export interface Bank {
  id: string;
  name: string;
  logo_url: string;
}

export interface BankStatus {
  bank_id: string;
  name: string;
  logo_url: string;
  report_count: number;
  status: "operational" | "warning" | "down";
}
