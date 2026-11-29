'use client';

import React from 'react';
import { ICE_LABELS, SizeId, SUGAR_LABELS } from '../../../services/api';
import {
  formatVietnamDateTime,
  OrderResponse,
  RECEIVE_TYPE_LABELS,
} from '../../../services/order-contract';

const TICKET_SIZE_LABELS: Record<SizeId, string> = {
  S: 'Size S',
  M: 'Size M',
  L: 'Size L',
};

function formatTicketSize(size: SizeId): string {
  return TICKET_SIZE_LABELS[size] || `Size ${size}`;
}

export interface StaffBrewTicketProps {
  order: OrderResponse;
}

/**
 * Phiếu pha chế chỉ hiển thị khi in (@media print) cho đúng 1 đơn đang mở chi tiết.
 * Không in giá tiền, không in thông tin cá nhân của khách ngoài mã đơn.
 */
export default function StaffBrewTicket({ order }: StaffBrewTicketProps) {
  const createdAtText = formatVietnamDateTime(order.createdAt);
  const orderNote = order.note?.trim() || '';
  const receiveTypeLabel = RECEIVE_TYPE_LABELS[order.receiveType] || order.receiveType;

  return (
    <article
      aria-label={`Phiếu pha chế đơn #${order.orderNumber}`}
      data-testid={`staff-brew-ticket-${order.orderNumber}`}
      className="hidden print:block print:w-full print:max-w-[80mm] print:mx-auto print:bg-white print:text-black print:font-sans print:text-xs print:leading-snug"
    >
      <header className="border-b border-dashed border-black pb-2 mb-2 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wider">BrewLite</p>
        <h2 className="text-sm font-bold uppercase tracking-wide">Phiếu pha chế</h2>
      </header>

      <div className="border-b border-dashed border-black pb-2 mb-2 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-base font-bold">Đơn #{order.orderNumber}</span>
          <span className="font-semibold uppercase text-[11px]">{receiveTypeLabel}</span>
        </div>

        {createdAtText && (
          <p className="text-[11px]">
            <span className="font-semibold">Giờ đặt:</span> {createdAtText}
          </p>
        )}

        {orderNote && (
          <p className="text-[11px] border border-black px-1.5 py-1">
            <span className="font-semibold">Ghi chú đơn:</span> {orderNote}
          </p>
        )}
      </div>

      <ul className="divide-y divide-dashed divide-black/60">
        {order.items.map((item, index) => {
          const drinkOptions = [
            item.size ? formatTicketSize(item.size) : null,
            item.sugarLevel
              ? `Đường ${SUGAR_LABELS[item.sugarLevel] || item.sugarLevel}`
              : null,
            item.iceLevel ? ICE_LABELS[item.iceLevel] || item.iceLevel : null,
          ].filter((part): part is string => Boolean(part));

          const toppings = item.toppings ?? [];
          const itemNote = item.note?.trim() || '';

          return (
            <li
              key={item.id ?? `${order.id}-ticket-item-${index}`}
              className="py-1.5 break-inside-avoid"
            >
              <div className="flex items-start justify-between gap-2 font-bold text-[13px]">
                <span>{item.productName}</span>
                <span className="shrink-0">x{item.quantity}</span>
              </div>

              {drinkOptions.length > 0 && (
                <p className="mt-0.5 text-[11px]">{drinkOptions.join(' • ')}</p>
              )}

              {toppings.length > 0 && (
                <p className="mt-0.5 text-[11px]">
                  Topping: {toppings.map((t) => t.name).join(', ')}
                </p>
              )}

              {itemNote && (
                <p className="mt-0.5 text-[11px] italic">Ghi chú món: {itemNote}</p>
              )}
            </li>
          );
        })}
      </ul>

      <footer className="mt-2 pt-2 border-t border-dashed border-black text-center text-[10px]">
        <p>Tổng số dòng món: {order.items.length}</p>
      </footer>
    </article>
  );
}
