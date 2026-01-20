// apps/api/src/modules/transactions/transactions.service.ts
@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTransactionDto, userId: string, outletId: string) {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Generate Nomor Invoice (Contoh: INV-202310-0001)
      const invoiceNumber = `INV-${Date.now()}`;

      // 2. Simpan Transaksi Utama
      const transaction = await tx.transaction.create({
        data: {
          invoiceNumber,
          outletId,
          userId,
          customerId: dto.customerId,
          totalAmount: dto.totalAmount,
          taxAmount: dto.taxAmount,
          discountAmount: dto.discountAmount,
          finalAmount: dto.finalAmount,
          paymentMethod: dto.paymentMethod,
          status: 'PAID',
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.price,
              subtotal: item.price * item.quantity,
            })),
          },
        },
      });

      // 3. Update Stok (Kurangi)
      for (const item of dto.items) {
        const stock = await tx.stock.findFirst({
          where: { productId: item.productId, outletId },
        });

        if (!stock || stock.quantity < item.quantity) {
          throw new BadRequestException(`Stok produk ID ${item.productId} tidak mencukupi`);
        }

        await tx.stock.update({
          where: { id: stock.id },
          data: { quantity: { decrement: item.quantity } },
        });
      }

      // 4. Update Loyalty Points (Jika ada customer)
      if (dto.customerId) {
        const pointsEarned = Math.floor(dto.finalAmount / 10000); // 1 point tiap kelipatan 10rb
        await tx.customer.update({
          where: { id: dto.customerId },
          data: { points: { increment: pointsEarned } },
        });
      }

      return transaction;
    });
  }
}