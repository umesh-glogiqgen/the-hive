import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function check() {
    console.log("Checking Supabase connection...");
    const { data: posts, error: postsError } = await supabase.from("posts").select("id").limit(1);
    if (postsError) {
        console.error("Error fetching posts:", postsError.message);
    } else {
        console.log("Posts table accessible. Found:", posts.length);
    }

    const { data: signals, error: signalsError } = await supabase.from("signals").select("id").limit(1);
    if (signalsError) {
        console.error("Error fetching signals:", signalsError.message);
    } else {
        console.log("Signals table accessible. Found:", signals.length);
    }
}

check().catch(console.error);
