-- Create solar_bookings table
CREATE TABLE IF NOT EXISTS public.solar_bookings (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL, -- Nullable for guest checkouts
    full_name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    address text NOT NULL,
    monthly_units integer NOT NULL,
    system_size_kw numeric NOT NULL,
    panels_required integer NOT NULL,
    estimated_cost numeric NOT NULL,
    request_type text NOT NULL CHECK (request_type IN ('service_request', 'installation_booking')),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'completed', 'cancelled')),
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Set up RLS
ALTER TABLE public.solar_bookings ENABLE ROW LEVEL SECURITY;

-- Allow public to insert (so guests can book)
CREATE POLICY "Enable insert for all users" ON public.solar_bookings
    FOR INSERT WITH CHECK (true);

-- Allow admins to read all bookings
CREATE POLICY "Enable read access for admins" ON public.solar_bookings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

-- Allow admins to update bookings
CREATE POLICY "Enable update access for admins" ON public.solar_bookings
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

-- Allow authenticated users to view their own bookings
CREATE POLICY "Enable read access for users own bookings" ON public.solar_bookings
    FOR SELECT USING (
        auth.uid() = user_id
    );

-- Set up realtime
alter publication supabase_realtime add table solar_bookings;
