import { NextResponse } from 'next/server';
import { lookupOrderInBackend, placeOrderInBackend } from '@/lib/api';
import { isRequired, isValidPhone, isValidPin, isValidEmail } from '@/lib/validations';
import type { PlaceOrderPayload } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const order_id = searchParams.get('order_id') || '';
  const phone = searchParams.get('phone') || '';

  if (!isRequired(order_id, 3) || !isValidPhone(phone)) {
    return NextResponse.json({ success: false, error: 'Enter a valid Order ID and 10-digit mobile number.' }, { status: 400 });
  }

  try {
    const data = await lookupOrderInBackend({ order_id, phone });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to look up order.' },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PlaceOrderPayload;
    const customer_name = String(body.customer_name || '').trim();
    const phone = String(body.phone || '').trim();
    const delivery_address = String(body.delivery_address || '').trim();
    const district = String(body.district || '').trim();
    const state = String(body.state || '').trim();
    const pin_code = String(body.pin_code || '').trim();
    const payment_method = String(body.payment_method || 'Cash on Delivery').trim();

    if (
      !isRequired(customer_name, 2) ||
      !isValidPhone(phone) ||
      !isRequired(delivery_address, 5) ||
      !isRequired(district, 2) ||
      !isRequired(state, 2) ||
      !isValidPin(pin_code) ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json({ success: false, error: 'Please check your delivery details and cart.' }, { status: 400 });
    }
    if (body.items.some((item) => !item.id || !isRequired(item.name) || !isRequired(item.weight) || !Number.isFinite(item.price) || item.price <= 0 || !Number.isInteger(item.qty) || item.qty < 1)) {
      return NextResponse.json({ success: false, error: 'Your cart contains an invalid item.' }, { status: 400 });
    }

    const payload: PlaceOrderPayload = {
      items: body.items,
      customer_name,
      phone,
      delivery_address,
      district,
      state,
      pin_code,
      payment_method,
    };
    const data = await placeOrderInBackend(payload);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to place order.' },
      { status: 502 },
    );
  }
}
