import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { type, orderId, quotationId, status } = await req.json()

    // 1. We would fetch the order/quotation details from Supabase using the ID
    // 2. We would construct the HTML email template based on `type` and `status`
    // For now, we simulate this logic
    
    console.log(`[Email Notification] Triggered for ${type} - Status: ${status}`)

    if (!RESEND_API_KEY) {
      console.warn("RESEND_API_KEY is not set. Email not sent, but function executed successfully.")
      return new Response(
        JSON.stringify({ message: "Simulated success (No Resend API key)" }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'FutureHome <updates@futurehome.pk>', // MUST be verified in Resend
        to: ['customer@example.com'], // In reality, fetch customer email from DB
        subject: type === 'order_status_update' ? `Order Update: ${status}` : `Quotation Update: ${status}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h2>Hello!</h2>
            <p>There is an update regarding your recent ${type === 'order_status_update' ? 'Order' : 'Quotation'}.</p>
            <p><strong>New Status:</strong> ${status}</p>
            <br/>
            <p>Thank you for choosing FutureHome.</p>
          </div>
        `,
      }),
    })

    const data = await res.json()

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
