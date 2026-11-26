import { Brackets, Repository } from 'typeorm';
import { StockQueryDto } from './dto/inventory.dto';
import { Stock } from './entidades/stock.entity';

export type StockFilters = Omit<StockQueryDto, 'page' | 'limit'>;

/** Consulta común de saldos; la paginación pertenece únicamente al listado. */
export function stockQuery(repository: Repository<Stock>, query: StockFilters) {
  const builder = repository.createQueryBuilder('stock')
    .leftJoinAndSelect('stock.presentation', 'presentation')
    .leftJoinAndSelect('presentation.product', 'product')
    .leftJoinAndSelect('presentation.unit', 'unit')
    .leftJoinAndSelect('product.category', 'category')
    .leftJoinAndSelect('product.productLine', 'productLine')
    .orderBy('product.code', 'ASC')
    .addOrderBy('presentation.description', 'ASC')
    .addOrderBy('stock.id', 'ASC');
  if (query.q) {
    builder.andWhere(new Brackets((where) => where
      .where('CAST(product.code AS text) ILIKE :q', { q: `%${query.q}%` })
      .orWhere('unaccent(product.name) ILIKE unaccent(:q)', { q: `%${query.q}%` })
      .orWhere('unaccent(presentation.description) ILIKE unaccent(:q)', { q: `%${query.q}%` })));
  }
  if (query.productId) builder.andWhere('presentation.productId = :productId', { productId: query.productId });
  if (query.categoryId) builder.andWhere('product.categoryId = :categoryId', { categoryId: query.categoryId });
  if (query.productLineId) builder.andWhere('product.productLineId = :productLineId', { productLineId: query.productLineId });
  if (query.status) builder.andWhere('presentation.status = :status', { status: query.status });
  if (query.onlyWithStock) builder.andWhere('(stock.physicalQuantity > 0 OR stock.reservedQuantity > 0)');
  return builder;
}
