-- Create Coupons Table
CREATE TABLE public.coupons (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  code text UNIQUE NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric NOT NULL,
  min_order_amount numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert a sample coupon
INSERT INTO public.coupons (code, discount_type, discount_value, min_order_amount)
VALUES ('WELCOME10', 'percentage', 10, 5000);

-- Create Orders Table
CREATE TABLE public.orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id), -- optional for guest checkout, but usually required for enterprise
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  subtotal numeric NOT NULL,
  tax numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL,
  shipping_address jsonb NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('jazzcash', 'easypaisa', 'cod')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  coupon_code text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Order Items Table
CREATE TABLE public.order_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id),
  quantity integer NOT NULL CHECK (quantity > 0),
  price_at_time numeric NOT NULL, -- The price the user actually paid
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Policies for Coupons (Public read)
CREATE POLICY "Coupons are viewable by everyone" ON public.coupons
  FOR SELECT USING (true);

-- Policies for Orders (Users can see their own orders)
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policies for Order Items
CREATE POLICY "Users can view their own order items" ON public.order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can insert order items" ON public.order_items
  FOR INSERT WITH CHECK (
    order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
  );

-- Create transactional place_order RPC Function
CREATE OR REPLACE FUNCTION place_order(
  p_user_id uuid,
  p_subtotal numeric,
  p_tax numeric,
  p_discount numeric,
  p_total numeric,
  p_shipping_address jsonb,
  p_payment_method text,
  p_items jsonb, -- Array of { product_id, quantity, price }
  p_coupon_code text DEFAULT NULL
) RETURNS uuid AS $$
DECLARE
  v_order_id uuid;
  v_item record;
  v_stock int;
BEGIN
  -- 1. Create the order
  INSERT INTO public.orders (
    user_id, subtotal, tax, discount, total, shipping_address, payment_method, coupon_code
  )
  VALUES (
    p_user_id, p_subtotal, p_tax, p_discount, p_total, p_shipping_address, p_payment_method, p_coupon_code
  )
  RETURNING id INTO v_order_id;

  -- 2. Loop through items
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(product_id uuid, quantity int, price numeric)
  LOOP
    -- 2a. Check and decrement stock (SELECT ... FOR UPDATE prevents race conditions)
    SELECT stock_quantity INTO v_stock FROM public.products WHERE id = v_item.product_id FOR UPDATE;
    
    IF v_stock IS NULL OR v_stock < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product %', v_item.product_id;
    END IF;
    
    UPDATE public.products 
    SET stock_quantity = stock_quantity - v_item.quantity 
    WHERE id = v_item.product_id;

    -- 2b. Insert order item
    INSERT INTO public.order_items (order_id, product_id, quantity, price_at_time)
    VALUES (v_order_id, v_item.product_id, v_item.quantity, v_item.price);
  END LOOP;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
