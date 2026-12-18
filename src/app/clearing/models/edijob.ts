import { GlobalVariables } from '../../core/models/globalvariables';

export class EdiJob {
  pkid: string;
  file_id: string;
  source_table: string;
  job_slno: string;
  job_ref_no: string;
  job_ref_date: string;
  job_docno: string;
  shipper_name: string;
  shipper_branch_slno: string;
  shipper_address: string;
  billed_to: string;
  consignee_name: string;
  consignee_address: string;
  consignee_zip_code: string;
  buyersameasconsignee: string;
  buyer_name: string;
  buyer_address: string;
  buyer_zip_code: string;
  origin_country: string;
  origin_state: string;
  load_port: string;
  discharge_port: string;
  destination_port: string;
  commodity: string;
  cargo_movement: string;
  freight_terms: string;
  cargo_nature: string;
  total_pkgs: string;
  pkgs_unit: string;
  loose_pkgs: string;
  nt_wt: string;
  gr_wt: string;
  ch_wt: string;
  wt_unit: string;
  cbm: string;
  rbi_waiver_no: string;
  rbi_waiver_date: string;
  bank_name: string;
  ac_number: string;
  forex_ac_number: string;
  ad_code: string;
  nfei: string;
  job_selected: boolean;
  processed: string;
  invoice_nos: string;
  invoice_dt: string;
  invoice_count: string;
  remarks: string;
  file_format: string;

  msg_from_id: string;
  msg_to_id: string;
  msg_subject: string;
  msg_date: string;

  job_type: string;
  transport_mode: string;
  place_of_receipt: string;
  pre_carriage: string;
  discharge_country: string;
  destination_country: string;
  stuffed_at: string;
  total_containers: string;
  sb_remarks: string;
  shipping_bill_no: string;
  shipping_bill_date: string;
  isconsbuyersame: boolean;
  rec_branch_code: string;

  to_order_name: string;
  to_order_address: string;
  to_order_city: string;
  to_order_pincode: string;
  PackingList: EdiJobPacking[] = [];
  InvoiceList: EdiJobInvoicem[] = [];
  ItemList: EdiJobItem[] = [];
  rec_mode: string;
  _globalvariables: GlobalVariables;
}

export class EdiJobPacking {
  pkid: string;
  pack_slno: string;
  pack_from: string;
  pack_to: string;
  pack_unit: string;

  rec_mode: string;
  _globalvariables: GlobalVariables;
}

export class EdiJobInvoicem {
  pkid: string;
  inv_slno: string;
  inv_no: string;
  inv_date: string;
  inv_amt: string;
  inv_currency: string;
  inv_ex_rate: string;
  inv_payment_type: string;
  inv_valid_days: string;
  inv_contract_nature: string;
  inv_frt_amt: string;
  inv_frt_currency: string;
  inv_insurance_rate: string;
  inv_insurance_amt: string;
  inv_insurance_currency: string;
  inv_packing_amt: string;
  inv_packing_currency: string;
  inv_commission_rate: string;
  inv_commission_amt: string;
  inv_commission_currency: string;
  inv_fob_discount_rate: string;
  inv_fob_discount_amt: string;
  inv_fob_discount_currency: string;
  inv_other_deduction_rate: string;
  inv_other_deduction_amt: string;
  inv_other_deduction_currency: string;
  buyersameasconsignee: string;
  buyer_name: string;
  buyer_address: string;

  rec_mode: string;
  _globalvariables: GlobalVariables;
}

export class EdiJobItem {
  pkid: string;
  itm_slno: string;
  itm_invno: string;
  itm_hsn: string;
  itm_name: string;
  itm_dbk_desc: string;
  itm_scheme: string;
  itm_unit: string;
  itm_enduse: string;
  itm_igst_payment_status: string;
  itm_trade_agrement: string;
  rec_mode: string;
  itm_state: string;
  itm_district: string;
  itm_fr_qualifier: string;

  itm_job_id: string;
  itm_feild_name: string;

  _globalvariables: GlobalVariables;
}