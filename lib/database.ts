import postgres from 'postgres';
// Use Supabase's Session pooler with this driver. Its documented transaction-
// pooler/pipelining caveat makes that mode a poor fit for the budget transaction.
export const database = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL,{max:1,prepare:false,ssl:'require',connect_timeout:10,idle_timeout:20}) : null;
