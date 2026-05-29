import { supabase} from "./supabase.ts";

export interface Bank {
    id:string;
    name: string;
    logo_url:string;
}

export async function getBanks (): Promise < Bank[]>{
    const { data, error} = await supabase
    .from("banks")
    .select("*")
    .order('name', { ascending: true });

    if (error) {
        console.error("error obteniendo bancos: ", error.message);
        return [];
    }

    return data as Bank[];
}