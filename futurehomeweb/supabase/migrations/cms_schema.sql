-- Create CMS Pages table
CREATE TABLE IF NOT EXISTS public.cms_pages (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    content text,
    meta_title text,
    meta_description text,
    is_published boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create CMS Posts table
CREATE TABLE IF NOT EXISTS public.cms_posts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    excerpt text,
    content text,
    thumbnail_url text,
    author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    is_published boolean DEFAULT false,
    published_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS setup
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_posts ENABLE ROW LEVEL SECURITY;

-- Allow public to read published pages
CREATE POLICY "Enable read access for all published pages" ON public.cms_pages
    FOR SELECT USING (is_published = true);

-- Allow public to read published posts
CREATE POLICY "Enable read access for all published posts" ON public.cms_posts
    FOR SELECT USING (is_published = true);

-- Admin full access to CMS Pages
CREATE POLICY "Enable all access for admins on pages" ON public.cms_pages
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

-- Admin full access to CMS Posts
CREATE POLICY "Enable all access for admins on posts" ON public.cms_posts
    USING (
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

-- Insert default pages
INSERT INTO public.cms_pages (slug, title, is_published, content, meta_title, meta_description) VALUES
('about', 'About Us', true, '<h2>About FutureHome</h2><p>We are a leading smart home and solar provider in Pakistan.</p>', 'About FutureHome - Smart Home Solutions in Pakistan', 'Learn about FutureHome, the leading provider of smart home automation and solar energy solutions in Pakistan.'),
('privacy', 'Privacy Policy', true, '<h2>Privacy Policy</h2><p>Your privacy is important to us...</p>', 'Privacy Policy - FutureHome', 'Read the FutureHome privacy policy.'),
('terms', 'Terms and Conditions', true, '<h2>Terms and Conditions</h2><p>Welcome to FutureHome...</p>', 'Terms and Conditions - FutureHome', 'Read the FutureHome terms and conditions.'),
('faq', 'Frequently Asked Questions', true, '<h2>FAQ</h2><p>Here are some frequently asked questions...</p>', 'FAQ - FutureHome', 'Find answers to common questions about our products and services.')
ON CONFLICT (slug) DO NOTHING;

-- Storage Bucket for CMS Assets (Wait, we can create bucket via SQL or let admin do it in dashboard, I will create via SQL)
INSERT INTO storage.buckets (id, name, public) VALUES ('cms_assets', 'cms_assets', true) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Give public read access to cms_assets" ON storage.objects
    FOR SELECT USING (bucket_id = 'cms_assets');

CREATE POLICY "Give admin insert access to cms_assets" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'cms_assets' AND 
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

CREATE POLICY "Give admin update access to cms_assets" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'cms_assets' AND 
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );

CREATE POLICY "Give admin delete access to cms_assets" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'cms_assets' AND 
        EXISTS (
            SELECT 1 FROM public.user_roles ur
            JOIN public.roles r ON r.id = ur.role_id
            WHERE ur.user_id = auth.uid() AND r.name = 'admin'
        )
    );
