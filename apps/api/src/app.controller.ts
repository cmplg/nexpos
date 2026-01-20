import { Controller, Get, Post, Body, UnauthorizedException, Param, Put, Delete, Query } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('login')
  async login(@Body() data: any) {
    const user = await this.prisma.user.findUnique({ where: { username: data.username }, include: { outlet: true } });
    if (!user || user.password !== data.password) throw new UnauthorizedException();
    await this.prisma.auditLog.create({ data: { userId: user.id, userName: user.name, action: 'LOGIN' } });
    return user;
  }

  @Post('register-first')
  async register() {
    return this.prisma.user.create({ data: { username: 'admin', password: '123', name: 'Si Owner NexPOS', role: 'OWNER' } });
  }

  // --- OUTLET ---
  @Get('outlets') getOutlets() { return this.prisma.outlet.findMany(); }
  @Post('outlets') async addOutlet(@Body() data: any) {
    const out = await this.prisma.outlet.create({ data: { name: data.name, address: data.address, receiptSize: data.receiptSize } });
    await this.prisma.user.updateMany({ data: { outletId: out.id } });
    return out;
  }
  @Put('outlets/:id') updateOutlet(@Param('id') id: string, @Body() data: any) {
    return this.prisma.outlet.update({ where: { id }, data: { ...data, taxRate: parseFloat(data.taxRate) } });
  }

  // --- SHIFTS ---
  @Post('shifts/open') openShift(@Body() data: any) {
    return this.prisma.shift.create({ data: { ...data, startingCash: parseFloat(data.cash) } });
  }
  @Get('shifts/active/:userId') async getActiveShift(@Param('userId') userId: string) {
    const s = await this.prisma.shift.findFirst({ where: { userId, endTime: null } });
    return s || {}; // Return {} instead of null to prevent frontend crash
  }
  @Get('shifts/summary/:shiftId') async getSum(@Param('shiftId') id: string) {
    const s = await this.prisma.shift.findUnique({ where: { id } });
    const trxs = await this.prisma.transaction.findMany({ where: { userId: s.userId, createdAt: { gte: s.startTime } } });
    return {
      totalSold: trxs.reduce((a, b) => a + b.totalAmount, 0),
      cashSold: trxs.filter(t => t.paymentMethod === 'CASH').reduce((a, b) => a + b.totalAmount, 0),
      qrisSold: trxs.filter(t => t.paymentMethod === 'QRIS').reduce((a, b) => a + b.totalAmount, 0),
      debitSold: trxs.filter(t => t.paymentMethod === 'DEBIT').reduce((a, b) => a + b.totalAmount, 0),
      trxCount: trxs.length
    };
  }
  @Get('shifts/transactions/:shiftId') async getShiftTrx(@Param('shiftId') id: string) {
    const s = await this.prisma.shift.findUnique({ where: { id } });
    return this.prisma.transaction.findMany({ where: { userId: s.userId, createdAt: { gte: s.startTime } } });
  }
  @Put('shifts/close/:id') closeShift(@Param('id') id: string, @Body() data: any) {
    return this.prisma.shift.update({ where: { id }, data: { ...data, endTime: new Date(), actualCash: parseFloat(data.actualCash) } });
  }

  // --- PRODUCTS ---
  @Get('products') getProducts() { return this.prisma.product.findMany({ orderBy: { name: 'asc' } }); }
  @Post('products') addProduct(@Body() data: any) { return this.prisma.product.create({ data: { ...data, price: parseFloat(data.price), stock: parseInt(data.stock) } }); }
  @Put('products/:id') updateProduct(@Param('id') id: string, @Body() data: any) { return this.prisma.product.update({ where: { id }, data: { ...data, price: parseFloat(data.price), stock: parseInt(data.stock) } }); }
  @Delete('products/:id') deleteProduct(@Param('id') id: string) { return this.prisma.product.delete({ where: { id } }); }
  @Get('categories') async getCats() {
    const c = await this.prisma.product.findMany({ select: { category: true }, distinct: ['category'] });
    return c.map(i => i.category);
  }

  // --- TABLES & CUSTOMERS ---
  @Get('tables') getTables() { return this.prisma.table.findMany({ orderBy: { number: 'asc' } }); }
  @Post('tables') addTable(@Body() data: any) { return this.prisma.table.create({ data: { number: data.number, status: 'AVAILABLE' } }); }
  @Put('tables/:id') updateTable(@Param('id') id: string, @Body() data: any) { return this.prisma.table.update({ where: { id }, data }); }
  @Get('customers') getCustomers() { return this.prisma.customer.findMany(); }
  @Post('customers') addCustomer(@Body() data: any) { return this.prisma.customer.create({ data }); }

  // --- TRANSACTIONS & REPORTS ---
  @Post('transactions') createTrx(@Body() data: any) {
    return this.prisma.transaction.create({ data: { invoiceNumber: 'INV-' + Date.now(), totalAmount: data.total, paymentMethod: data.paymentMethod, outletId: data.outletId, userId: data.userId } });
  }
  @Get('reports') async getReports() {
    const t = await this.prisma.transaction.findMany({ orderBy: { createdAt: 'desc' } });
    const rev = t.reduce((a, b) => a + b.totalAmount, 0);
    return {
      totalRevenue: rev, history: t.slice(0, 10), totalOrders: t.length,
      chartData: t.slice(0,10).map(i => ({ date: new Date(i.createdAt).toLocaleDateString('id-ID'), amount: i.totalAmount })),
      salesByPayment: [{name: 'CASH', value: t.filter(x => x.paymentMethod === 'CASH').length}, {name: 'QRIS', value: t.filter(x => x.paymentMethod === 'QRIS').length}]
    };
  }
  @Get('users') getUsers() { return this.prisma.user.findMany({ include: { outlet: true } }); }
  @Get('logs') getLogs() { return this.prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }); }
}