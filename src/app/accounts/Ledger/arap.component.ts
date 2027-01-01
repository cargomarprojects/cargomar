
import { Component, ViewEncapsulation, Input, OnInit, OnDestroy, ViewChild, ElementRef, HostListener } from '@angular/core';

import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';


import { ActivatedRoute } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';

import { Ledgerh } from '../models/ledgerh';
import { Ledgert } from '../models/ledgert';
import { ArApService } from '../services/arap.service';

import { CostCentert } from '../models/costcentert';
import { LedgerXref } from '../models/ledgerxref';

import { pendinglist } from '../models/pendinglist';

import { SearchTable } from '../../shared/models/searchtable';
import { PendingListComponent } from './Pendinglist.component';
import { DateComponent } from '../../shared/date/date.component';
import { MemoComponent } from '../../shared/memo/memo.component';
import { AddressUpdateComponent } from './addressupdate.component';

//Arap Component
// 1.Invoice
// 2.Payment Invoice
// 3.General Expense
// 4.Debit Note
// 5.Credit Note
// 6.Inward Debit Note
// 7.Inward Credit Note
// 8.Inward Credit Note(GE)

//Ledger Component
// 1.Costing Invoice
// 2.Costing JV
// 3.Cash Receipt
// 4.Cash Payment
// 5.Bank Receipt
// 6.Bank Payment
// 7.Bank Payment HO
// 8.Journal Voucher

@Component({
  selector: 'app-arap',
  templateUrl: './arap.component.html',
  providers: [ArApService]
})

export class ArApComponent {
  // Local Variables
  title = 'Ledger Details';

  @ViewChild('jvh_date') private jvh_date: DateComponent;
  @ViewChild('addinvdesc') private _addinvdesc: MemoComponent;
  @ViewChild('okBtn') private _okBtn: ElementRef;

  @Input() menuid: string = '';
  @Input() type: string = '';
  @Input() subtype: string = '';
  @Input() editdrcr: string = '';
  @Input() editdoc: string = 'Y';


  headerdrcr: string = '';
  detaildrcr: string = '';

  InitCompleted: boolean = false;
  menu_record: any;

  bAdmin: boolean = false;
  bDocs: boolean = false;
  lock_record: boolean = false;
  lock_date: boolean = false;
  lock_cc: boolean = false;
  cc_lock_status: string = '';

  selectedRowIndex = 0;
  bImport = false;
  modal: any;

  CanShowDoc = true;
  disableSave = true;
  loading = false;
  currentTab = 'LIST';
  DetailTab = 'LIST';

  bChanged: boolean;
  bapprovalstatus = '';
  searchstring = '';
  page_count = 0;
  page_current = 0;
  page_rows = 0;
  page_rowcount = 0;

  sub: any;
  urlid: string;
  submodal: any;
  bShowPasteData: boolean = false;

  ProcessPendingList: boolean = false;

  LockErrorMessage = "";
  ErrorMessage = "";
  InfoMessage = "";
  remarks: boolean = false;
  mode = '';
  pkid = '';
  fromdate: string = "";
  todate: string = "";

  bPrint = false;
  modeDetail = '';

  diff: number = 0;
  uploadedFilesName: string = '';
  uploadedFilesPath: string = '';

  mSubject: string = '';
  mMsg: string = '';
  sHtml: string = '';
  AttachList: any[] = [];

  // Array For Displaying List
  RecordList: Ledgerh[] = [];
  // Single Record for add/edit/view details
  Record: Ledgerh = new Ledgerh;

  CCList: CostCentert[] = [];


  PendingListRecords: pendinglist[] = [];

  Recorddet: Ledgert = new Ledgert;

  PARTYRECORD: SearchTable = new SearchTable();
  PARTYADDRECORD: SearchTable = new SearchTable();
  INVCURRECORD: SearchTable = new SearchTable();
  STATERECORD: SearchTable = new SearchTable();

  ACCRECORD: SearchTable = new SearchTable();
  CURRECORD: SearchTable = new SearchTable();
  SACRECORD: SearchTable = new SearchTable();

  CNTRTYPERECORD: SearchTable = new SearchTable();

  PANRECORD: SearchTable = new SearchTable();

  constructor(
    private modalService: NgbModal,
    private mainService: ArApService,
    private route: ActivatedRoute,
    public gs: GlobalService
  ) {
    this.page_count = 0;
    this.page_rows = 20;

    this.page_current = 0;

    // URL Query Parameter
    this.sub = this.route.queryParams.subscribe(params => {
      if (params["parameter"] != "") {

        this.InitCompleted = true;

        var options = JSON.parse(params["parameter"]);
        this.menuid = options.menuid;
        this.type = options.type;
        this.subtype = options.subtype;
        this.editdrcr = options.editdrcr;
        this.editdoc = 'Y';
        if (options.editdoc)
          this.editdoc = options.editdoc;

        if (this.subtype == 'AR') {
          this.headerdrcr = 'DR';
          this.detaildrcr = 'CR';
        }
        if (this.subtype == 'AP') {
          this.headerdrcr = 'CR';
          this.detaildrcr = 'DR';
        }
        this.InitComponent();

      }
    });

  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === 'Enter') {
      event.preventDefault();

      // Move focus to last input.
      // Current input's blur event will fire automatically.
      if (this._okBtn) {
        this._okBtn.nativeElement.focus();
      }

      setTimeout(() => {
        this.Ok();
      }, 0);

    }
  }

  // Init Will be called After executing Constructor
  ngOnInit() {
    if (!this.InitCompleted) {
      this.InitComponent();
    }
  }

  InitComponent() {
    this.fromdate = this.gs.globalData.arap_fromdate;
    this.todate = this.gs.globalData.arap_todate;
    this.bapprovalstatus = "";
    this.bDocs = false
    this.bAdmin = false;
    this.bPrint = false;
    this.bImport = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_docs)
        this.bDocs = true;
      if (this.menu_record.rights_admin)
        this.bAdmin = true;
      if (this.menu_record.rights_approval.length > 0)
        this.bapprovalstatus = this.menu_record.rights_approval.toString();
      this.bPrint = this.menu_record.rights_print;
      if (this.menu_record.rights_approval.toString() == "{IMPORT}" || ((this.type == "PN-CI" || this.type == "PN-JV") && this.gs.globalVariables.user_code == 'ADMIN'))
        this.bImport = true;
    }
    this.InitLov();
    this.LoadCombo();
  }

  // Destroy Will be called when this component is closed
  ngOnDestroy() {
    this.sub.unsubscribe();
    if (this.submodal != null && this.submodal != undefined)
      this.submodal.unsubscribe();
  }

  LoadCombo() {
    this.currentTab = 'LIST';
    this.List("NEW");
  }


  InitLov(saction: string = '') {


    if (saction == 'PARTY' || saction == '') {
      this.PARTYRECORD = new SearchTable();
      this.PARTYRECORD.controlname = "PARTY";
      this.PARTYRECORD.displaycolumn = "CODE";
      this.PARTYRECORD.type = "ACCTM";
      this.PARTYRECORD.id = "";
      this.PARTYRECORD.code = "";
      this.PARTYRECORD.name = "";

      this.PARTYRECORD.where = "";

      //FRTRATECHANGE
      if (this.type == 'IN' || this.type == 'CN')
        this.PARTYRECORD.where = "( acc_type_id in (select actype_pkid from actypem where rec_company_code ='" + this.gs.globalVariables.comp_code + "'  and actype_name = 'DEBTORS') or acc_code in('1105001','1205001','1305001','1405001','1105111','1205111','1405111') )";
      if (this.type == 'PN' || this.type == 'CI')
        this.PARTYRECORD.where = " acc_type_id in (select actype_pkid from actypem where rec_company_code ='" + this.gs.globalVariables.comp_code + "'  and actype_name = 'CREDITORS') ";
      if (this.type == 'PN-JV' || this.type == 'PN-CI')
        this.PARTYRECORD.where = " (acc_type_id in (select actype_pkid from actypem where rec_company_code ='" + this.gs.globalVariables.comp_code + "'  and actype_name in ('CREDITORS','ASSET'))) or (acc_group_id in (select acgrp_pkid from acgroupm where rec_company_code ='" + this.gs.globalVariables.comp_code + "'  and acgrp_name in ('SECURED LOANS'))) ";
      if (this.type == 'PN-RC')
        this.PARTYRECORD.where = " (acc_pkid in (select cust_pkid from customerm where rec_company_code ='" + this.gs.globalVariables.comp_code + "'  and cust_is_ungst='Y') )";
    }
    if (saction == 'PARTYADDRESS' || saction == '') {
      this.PARTYADDRECORD = new SearchTable();
      this.PARTYADDRECORD.controlname = "PARTYADDRESS";
      this.PARTYADDRECORD.displaycolumn = "CODE";
      this.PARTYADDRECORD.type = "CUSTOMERADDRESS";
      this.PARTYADDRECORD.id = "";
      this.PARTYADDRECORD.code = "";
      this.PARTYADDRECORD.name = "";
      this.PARTYADDRECORD.parentid = "";
    }

    if (saction == 'INVCURRENCY' || saction == '') {
      this.INVCURRECORD = new SearchTable();
      this.INVCURRECORD.controlname = "INVCURRENCY";
      this.INVCURRECORD.displaycolumn = "CODE";
      this.INVCURRECORD.type = "CURRENCY";
      this.INVCURRECORD.id = "";
      this.INVCURRECORD.code = "";
      this.INVCURRECORD.name = "";
    }

    if (saction == 'GSTSTATE' || saction == '') {
      this.STATERECORD = new SearchTable();
      this.STATERECORD.controlname = "GSTSTATE";
      this.STATERECORD.displaycolumn = "CODE";
      this.STATERECORD.type = "STATE";
      this.STATERECORD.id = "";
      this.STATERECORD.code = "";
      this.STATERECORD.name = "";
    }

    if (saction == 'ACCTM' || saction == 'DETAIL' || saction == '') {
      this.ACCRECORD = new SearchTable();
      this.ACCRECORD.controlname = "ACCTM";
      this.ACCRECORD.displaycolumn = "CODE";
      this.ACCRECORD.type = "ACCTM";
      this.ACCRECORD.id = "";
      this.ACCRECORD.code = "";
      this.ACCRECORD.name = "";
      this.ACCRECORD.where = "";
    }
    if (saction == 'CURRENCY' || saction == 'DETAIL' || saction == '') {
      this.CURRECORD = new SearchTable();
      this.CURRECORD.controlname = "CURRENCY";
      this.CURRECORD.displaycolumn = "CODE";
      this.CURRECORD.type = "CURRENCY";
      this.CURRECORD.id = "";
      this.CURRECORD.code = "";
      this.CURRECORD.name = "";
    }

    if (saction == 'SAC' || saction == 'DETAIL' || saction == '') {
      this.SACRECORD = new SearchTable();
      this.SACRECORD.controlname = "SAC";
      this.SACRECORD.displaycolumn = "CODE";
      this.SACRECORD.type = "SAC";
      this.SACRECORD.id = "";
      this.SACRECORD.code = "";
    }

    if (saction == 'CNTRTYPE' || saction == 'DETAIL' || saction == '') {
      this.CNTRTYPERECORD = new SearchTable();
      this.CNTRTYPERECORD.controlname = "CNTRTYPE";
      this.CNTRTYPERECORD.displaycolumn = "CODE";
      this.CNTRTYPERECORD.type = "CONTAINER TYPE";
      this.CNTRTYPERECORD.id = "";
      this.CNTRTYPERECORD.code = "";
      this.CNTRTYPERECORD.name = "";
    }

    if (saction == 'PAN' || saction == 'DETAIL' || saction == '') {
      this.PANRECORD = new SearchTable();
      this.PANRECORD.controlname = "PAN";
      this.PANRECORD.displaycolumn = "CODE";
      this.PANRECORD.type = "PAN";
      this.PANRECORD.id = "";
      this.PANRECORD.code = "";
    }


  }

  LovSelected(_Record: SearchTable) {

    let _bchanged: boolean = false;

    _bchanged = false;
    if (_Record.controlname == "PARTY") {
      if (this.Record.jvh_acc_id != _Record.id)
        _bchanged = true;

      this.Record.jvh_acc_id = _Record.id;
      this.Record.jvh_acc_code = _Record.code;
      this.Record.jvh_acc_name = _Record.name;

      if (_bchanged) {
        this.InitLov('PARTYADDRESS');
        this.PARTYADDRECORD.id = "";
        this.PARTYADDRECORD.code = "";
        this.PARTYADDRECORD.name = "";
        this.PARTYADDRECORD.parentid = this.Record.jvh_acc_id;
        this.Record.jvh_acc_br_id = "";
        this.Record.jvh_acc_br_slno = "";
        this.Record.jvh_gstin = '';

        this.InitLov('GSTSTATE');
        this.STATERECORD.id = '';
        this.STATERECORD.code = '';
        this.STATERECORD.name = '';
      }
    }
    if (_Record.controlname == "PARTYADDRESS") {
      this.Record.jvh_acc_br_id = _Record.id;
      this.Record.jvh_acc_br_slno = _Record.code;
      this.Record.jvh_acc_br_address = this.GetBrAddress(_Record.name).address;
      this.Record.jvh_gstin = _Record.col1;
      this.Record.jvh_state_id = _Record.col2;
      this.Record.jvh_state_code = _Record.col3;
      this.Record.jvh_state_name = _Record.col4;

      this.Record.jvh_sez = false;
      if (_Record.col5 == "Y")
        this.Record.jvh_sez = true;

      this.Record.jvh_is_export = false;
      if (_Record.col7 == "Y")
        this.Record.jvh_is_export = true;

      this.InitLov('GSTSTATE');

      this.STATERECORD.id = this.Record.jvh_state_id;
      this.STATERECORD.code = this.Record.jvh_state_code;
      this.STATERECORD.name = this.Record.jvh_state_name;

      this.Record.jvh_gst_type = this.gs.getGstType(this.Record.jvh_gstin, this.Record.jvh_state_code, this.Record.jvh_sez, this.Record.jvh_igst_exception);


    }

    if (_Record.controlname == "INVCURRENCY") {
      this.Record.jvh_curr_id = _Record.id;
      this.Record.jvh_curr_code = _Record.code;
      this.Record.jvh_curr_name = _Record.name;
      this.Record.jvh_exrate = _Record.rate;
    }

    if (_Record.controlname == "GSTSTATE") {
      this.Record.jvh_state_id = _Record.id;
      this.Record.jvh_state_code = _Record.code;
      this.Record.jvh_state_name = _Record.name;
      this.Record.jvh_gst_type = this.gs.getGstType(this.Record.jvh_gstin, this.Record.jvh_state_code, this.Record.jvh_sez, this.Record.jvh_igst_exception);
    }

    if (_Record.controlname == "ACCTM") {
      this.Recorddet.jv_acc_id = _Record.id;
      this.Recorddet.jv_acc_code = _Record.code;
      this.Recorddet.jv_acc_name = _Record.name;
      this.Recorddet.jv_acc_against_invoice = _Record.col1;   // Against Invoice
      this.Recorddet.jv_acc_cost_centre = _Record.col2;      //  Cost Center
      this.Recorddet.jv_acc_main_code = _Record.col3;      //  Main Code
      this.Recorddet.jv_acc_type_name = _Record.col6;      //  Main Code
      this.Recorddet.jv_is_taxable = false;
      if (_Record.col4 == "Y") {
        this.Recorddet.jv_is_taxable = true;      //  Taxable
        this.Recorddet.jv_gst_edited = false;
      }

      //RCM-1
      this.Recorddet.jv_is_rcm = false;
      if (_Record.col8 == "Y") {
        this.Recorddet.jv_is_rcm = true;      //  Taxable
      }



      this.SearchRecord('taxcode');
    }
    if (_Record.controlname == "CURRENCY") {
      this.Recorddet.jv_curr_id = _Record.id;
      this.Recorddet.jv_curr_code = _Record.code;
      this.Recorddet.jv_curr_name = _Record.name;
      this.Recorddet.jv_exrate = _Record.rate;
      this.bChanged = true;
      this.OnBlur('jv_exrate');
    }
    if (_Record.controlname == "PAN") {
      this.Recorddet.jv_pan_id = _Record.id;
      this.Recorddet.jv_pan_code = _Record.code;
      this.Recorddet.jv_pan_name = _Record.name;
    }


    if (_Record.controlname == "SAC") {
      this.Recorddet.jv_sac_id = _Record.id;
      this.Recorddet.jv_sac_code = _Record.code;
    }

    if (_Record.controlname == "CNTRTYPE") {
      this.Recorddet.jv_cntr_type_id = _Record.id;
      this.Recorddet.jv_cntr_type_code = _Record.code;
    }

  }


  //function for handling LIST/NEW/EDIT Buttons
  ActionHandler(action: string, id: string) {
    this.ErrorMessage = '';
    this.InfoMessage = '';
    if (action == 'LIST') {
      this.mode = '';
      this.pkid = '';
      this.currentTab = 'LIST';
      this.DetailTab = 'LIST';
    }
    else if (action === 'ADD') {
      this.currentTab = 'DETAILS';
      this.DetailTab = 'LIST';
      this.mode = 'ADD';
      this.ResetControls();
      this.NewRecord();
    }
    else if (action === 'EDIT') {
      this.currentTab = 'DETAILS';
      this.DetailTab = 'LIST';
      this.mode = 'EDIT';
      this.ResetControls();
      this.pkid = id;
      this.GetRecord(id);
    }
  }

  RemoveList(event: any) {
    if (event.selected) {
      var i;
      for (i = this.Record.CostCenterList.length - 1; i >= 0; i -= 1) {
        if (this.Record.CostCenterList[i].ct_jv_id === event.id) {
          this.Record.CostCenterList.splice(i, 1);
        }
      }

      this.Record.LedgerList.splice(this.Record.LedgerList.findIndex(rec => rec.jv_pkid == event.id), 1);
      this.FindTotal();
      if (this.type == "IN")
        this.RemoveAddDesc(event.id);
    }
  }

  RemoveAddDesc(Id: string) {
    this.loading = true;
    let SearchData = {
      pkid: Id,
    };
    this.ErrorMessage = '';
    this.mainService.RemoveAddDesc(SearchData)
      .subscribe(response => {
        this.loading = false;
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  ResetControls() {
    this.disableSave = true;
    if (!this.menu_record)
      return;

    if (this.menu_record.rights_admin)
      this.disableSave = false;
    if (this.mode == "ADD" && this.menu_record.rights_add)
      this.disableSave = false;
    if (this.mode == "EDIT" && this.menu_record.rights_edit)
      this.disableSave = false;

    return this.disableSave;
  }

  // Query List Data
  List(_type: string) {

    this.loading = true;

    let SearchData = {
      type: _type,
      rowtype: this.type,
      cc_category: '',
      cc_id: '',
      report_folder: this.gs.globalVariables.report_folder,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      searchstring: this.searchstring.toUpperCase(),
      page_count: this.page_count,
      page_current: this.page_current,
      page_rows: this.page_rows,
      page_rowcount: this.page_rowcount,
      from_date: this.fromdate,
      to_date: this.todate
    };


    this.ErrorMessage = '';
    this.InfoMessage = '';
    this.mainService.List(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == 'EXCEL')
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
        else {
          this.RecordList = response.list;
          this.page_count = response.page_count;
          this.page_current = response.page_current;
          this.page_rowcount = response.page_rowcount;
        }
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  NewRecord() {
    this.uploadedFilesName = '';
    this.uploadedFilesPath = '';
    this.lock_record = false;
    this.lock_date = false;
    this.lock_cc = false;
    this.cc_lock_status = '';
    this.pkid = this.gs.getGuid();

    this.Record = new Ledgerh();
    this.Record.jvh_pkid = this.pkid;
    this.Record.jvh_type = this.type;
    this.Record.jvh_subtype = this.subtype;
    this.Record.jvh_year = this.gs.globalVariables.year_code;
    this.Record.jvh_date = this.gs.defaultValues.today;
    this.Record.jvh_reference = '';
    this.Record.jvh_reference_date = '';
    this.Record.jvh_narration = '';

    this.Record.jvh_rec_source = 'JV';

    this.Record.jvh_is_einv = 'N';
    this.Record.jvh_einv_status = '';
    this.Record.jvh_irn = '';

    this.Record.jvh_acc_id = '';
    this.Record.jvh_acc_code = '';
    this.Record.jvh_acc_name = '';
    this.Record.jvh_acc_br_id = '';
    this.Record.jvh_sez = false;
    this.Record.jvh_is_export = false;

    this.Record.jvh_exwork = false;

    this.Record.jvh_igst_exception = false;


    this.Record.jvh_state_id = '';
    this.Record.jvh_state_code = '';
    this.Record.jvh_state_name = '';

    this.Record.jvh_gstin = '';
    this.Record.jvh_no_brok = false;
    this.Record.jvh_basic_frt = 0;
    this.Record.jvh_brok_per = 0;
    this.Record.jvh_brok_amt = 0;
    this.Record.jvh_brok_remarks = "";
    this.Record.jvh_remarks = "";
    this.Record.jvh_brok_exrate = 0;
    this.Record.jvh_brok_amt_inr = 0;

    this.Record.jvh_gst_type = '';

    this.Record.jvh_curr_id = this.gs.defaultValues.param_curr_local_id;
    this.Record.jvh_curr_code = this.gs.defaultValues.param_curr_local_code;
    this.Record.jvh_curr_name = this.gs.defaultValues.param_curr_local_code;
    this.Record.jvh_exrate = 1;


    if (this.subtype == "AR")
      this.Record.jvh_cc_category = "SI SEA EXPORT";
    if (this.subtype == "AP")
      this.Record.jvh_cc_category = "MBL SEA EXPORT";

    // General Expenses or General Expenses RCM
    if (this.editdoc == 'N') {
      this.Record.jvh_cc_category = "NA";
      this.lock_cc = true;
    }

    this.Record.jvh_cc_code = "";
    this.Record.jvh_cc_id = "";
    this.Record.jvh_cc_name = "";


    this.Record.jvh_org_invno = '';
    this.Record.jvh_org_invdt = '';

    this.Record.jvh_cgst_amt = 0;
    this.Record.jvh_sgst_amt = 0;
    this.Record.jvh_igst_amt = 0;
    this.Record.jvh_gst_amt = 0;

    this.Record.jvh_debit = 0;
    this.Record.jvh_credit = 0;

    this.Record.jvh_diff = 0;
    if (this.gs.globalVariables.comp_code == 'SGT')
      this.Record.jvh_banktype = 'SE';
    else
      this.Record.jvh_banktype = 'NA';
    this.Record.jvh_crdays = 0;

    //General Expenses RCM
    if (this.type == 'PN-RC') {
      this.Record.jvh_gst = true;
      this.Record.jvh_rc = true;
    }
    this.ProcessPendingList = false;

    this.InitLov();

    this.INVCURRECORD.id = this.Record.jvh_curr_id;
    this.INVCURRECORD.code = this.Record.jvh_curr_code;
    this.INVCURRECORD.name = this.Record.jvh_curr_code;

    this.Record.rec_mode = this.mode;


  }

  // Load a single Record for VIEW/EDIT
  GetRecord(Id: string) {
    this.loading = true;

    let SearchData = {
      pkid: Id,
    };

    this.LockErrorMessage = "";
    this.ErrorMessage = '';
    this.InfoMessage = '';
    this.mainService.GetRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.LockErrorMessage = response.lockedmsg;
        this.LoadData(response.record);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  LoadData(_Record: Ledgerh) {
    this.Record = _Record;

    this.Record.LedgerList = _Record.LedgerList;
    this.Record.CostCenterList = _Record.CostCenterList;
    //this.Record.XrefList = _Record.XrefList;

    this.ProcessPendingList = false;

    this.InitLov();

    this.PARTYRECORD.id = this.Record.jvh_acc_id;
    this.PARTYRECORD.code = this.Record.jvh_acc_code;
    this.PARTYRECORD.name = this.Record.jvh_acc_name;

    this.PARTYADDRECORD.id = this.Record.jvh_acc_br_id;
    this.PARTYADDRECORD.code = this.Record.jvh_acc_br_slno;
    this.PARTYADDRECORD.parentid = this.Record.jvh_acc_id;

    this.INVCURRECORD.id = this.Record.jvh_curr_id;
    this.INVCURRECORD.code = this.Record.jvh_curr_code;

    this.STATERECORD.id = this.Record.jvh_state_id;
    this.STATERECORD.code = this.Record.jvh_state_code;
    this.STATERECORD.name = this.Record.jvh_state_name;

    this.Record.rec_mode = this.mode;

    this.lock_record = true;
    this.lock_date = true;
    this.lock_cc = true;

    if (this.Record.jvh_edit_code.indexOf("{S}") >= 0)
      this.lock_record = false;
    if (this.Record.jvh_edit_code.indexOf("{D}") >= 0)
      this.lock_date = false;
    if (this.Record.jvh_edit_code.indexOf("{C}") >= 0)
      this.lock_cc = false;

    // General Expense
    if (this.editdoc == 'N')
      this.lock_cc = true;

    if (this.LockErrorMessage.length > 0) {
      this.ErrorMessage = this.LockErrorMessage;
      this.lock_record = true;
    }

    if (this.Record.jvh_allocation_found) {
      this.ErrorMessage += " | Cannot Edit Allocation Exists";
      this.lock_record = true;
    }

    this.FindTotal();

    this.ChangeAccList();

  }


  // Save Data
  Save() {

    this.FindTotal();

    if (!this.allvalid())
      return;
    this.loading = true;
    this.ErrorMessage = '';
    this.InfoMessage = '';


    this.Record._globalvariables = this.gs.globalVariables;
    this.Record.jvh_drcr = this.headerdrcr;
    this.Record.jvh_upload_files = this.uploadedFilesPath;
    this.mainService.Save(this.Record)
      .subscribe(response => {
        this.loading = false;

        if (this.mode == 'ADD') {
          this.lock_date = true;
          this.InfoMessage = "New Record Successfully Saved";
        }
        else
          this.InfoMessage = "Save Complete";

        this.mode = 'EDIT';
        this.Record.rec_mode = this.mode;
        this.RefreshList(response);

        alert(this.InfoMessage);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  allvalid() {
    let sError: string = "";
    let bret: boolean = true;
    this.ErrorMessage = '';
    this.InfoMessage = '';

    let isNegative: Boolean = false;
    let isGstMismatch: Boolean = false;
    let isGstBlank: Boolean = false;
    let Courier_Code_Found: Boolean = false;
    let Igst_Only_Code_Found: Boolean = false;



    let bOk: Boolean = false;
    let rowCount: number = 0;




    let cgst_dr = 0;
    let sgst_dr = 0;
    let igst_dr = 0;

    let cgst_cr = 0;
    let sgst_cr = 0;
    let igst_cr = 0;

    let gst_dr = 0;
    let gst_cr = 0;

    let _gst_amt = 0;


    if (this.Record.jvh_rec_source.trim() != "JV") {
      bret = false;
      sError += " | Cannot Edit,Records Created In Another Module";
    }


    if (this.type == 'PN') {
      if (this.Record.jvh_cc_category != 'MBL SEA EXPORT' && this.Record.jvh_cc_category != 'MBL SEA IMPORT' && this.Record.jvh_cc_category != 'MAWB AIR EXPORT' && this.Record.jvh_cc_category != 'MAWB AIR IMPORT' && this.Record.jvh_cc_category != 'GENERAL JOB' && this.Record.jvh_cc_category != 'NA') {
        bret = false;
        sError += " | Invalid Document Type";
      }
    }

    if (this.editdoc == 'N') {
      if (this.gs.isBlank(this.Record.jvh_org_invno) || this.gs.isBlank(this.Record.jvh_org_invdt)) {
        bret = false;
        sError += " | Original INV#/DT Cannot Be Blank";
      }

      if (!this.Record.jvh_gst) {
        bret = false;
        sError += " | GST need to be selected";
      }

      if (!this.Record.jvh_rc) {
        if (this.Record.jvh_gstin.length != 15) {
          bret = false;
          sError += " | Invalid GSTIN";
        }
      }

    }

    if (this.editdoc == 'Y') {
      if (this.Record.jvh_cc_code.trim().length <= 0 || this.Record.jvh_cc_id.trim().length <= 0) {
        bret = false;
        sError += " | Cost Center Code Cannot Be Blank";
      }
    }

    //FRTRATECHANGE
    if (this.Record.jvh_acc_code == "1105001" || this.Record.jvh_acc_code == "1205001" || this.Record.jvh_acc_code == "1305001" || this.Record.jvh_acc_code == "1405001" ||
      this.Record.jvh_acc_code == "1105111" || this.Record.jvh_acc_code == "1205111" || this.Record.jvh_acc_code == "1405111"
    ) {
      if ((this.type == 'IN') || this.type == 'CN') {
        sError += "";
      }
      else {
        bret = false;
        sError += " | Invalid Party Code";
      }
    }


    if (this.Record.jvh_state_id.trim() == "" || this.Record.jvh_state_code.trim() == "") {
      bret = false;
      sError += " | State Cannot Be Blank";
    }

    if (this.Record.jvh_gstin != "") {
      if (this.Record.jvh_gstin.length != 15) {
        bret = false;
        sError += " | Invalid GSTIN";
      }
    }

    if (this.Record.jvh_date.trim().length <= 0) {
      bret = false;
      sError += " | Date Cannot Be Blank";
    }

    if (this.type == 'PN' || this.type == 'DN' || this.type == 'CN' || this.type == 'DI' || this.type == 'CI') {

      if (this.type == 'PN' || this.type == 'DI' || this.type == 'CI') {
        if (this.Record.jvh_reference.trim().length <= 0) {
          bret = false;
          sError += " | Reference Number Cannot Be Blank (Inward DN/CN Number)";
        }
        if (this.Record.jvh_reference_date.trim().length <= 0) {
          bret = false;
          sError += " | Reference Date Cannot Be Blank ( (Inward DN/CN Date)";
        }
      }

      if (this.type == 'DN' || this.type == 'CN' || this.type == 'DI' || this.type == 'CI') {
        if (this.Record.jvh_org_invno.trim().length <= 0) {
          bret = false;
          sError += " | Org.Inv# Cannot Be Blank";
        }
        if (this.Record.jvh_org_invdt.trim().length <= 0) {
          bret = false;
          sError += " | Org.Inv Date Cannot Be Blank";
        }
      }
    }

    if (this.Record.jvh_einv_status == 'G') {
      bret = false;
      sError += " | IRN Generated";
    }


    if (this.Record.jvh_acc_id == '') {
      bret = false;
      sError += " | Party Cannot Be Blank";
    }

    if (this.Record.jvh_acc_br_id == '') {
      bret = false;
      sError += " | Party Address Cannot Be Blank";
    }

    if (this.Record.jvh_curr_id == '') {
      bret = false;
      sError += " | Invalid Currency";
    }
    if (this.Record.jvh_exrate <= 0) {
      bret = false;
      sError += " | Invalid Ex.Rate";
    }

    if (this.Record.jvh_narration.trim().length <= 0) {
      bret = false;
      sError += " | Narration Cannot Be Blank";
    }

    if (!this.Record.jvh_gst && this.Record.jvh_igst_exception) {
      bret = false;
      sError += " | Courier/Frt IGST Cannot Be Selected";
    }

    if (this.subtype == 'AP') {

      if (this.editdoc == 'Y') {
        if (this.Record.jvh_no_brok) {
          if (this.Record.jvh_brok_remarks.length <= 0) {
            bret = false;
            sError += " | Pls input Remarks for no Brokerage";
          }
          if (this.Record.jvh_basic_frt > 0 || this.Record.jvh_brok_per > 0 || this.Record.jvh_brok_amt > 0) {
            bret = false;
            sError += " | Basic Frt,Brok. Per,Brok. Amt Need to be zero";
          }
        }
        if (!this.Record.jvh_no_brok) {
          if (this.Record.jvh_brok_amt <= 0) {
            bret = false;
            sError += " | Brokerage Need To Be Entered";
          }
        }
      }
    }

    let IsRcmRecords = false;
    let IsNoRcmRecords = false;

    this.Record.LedgerList.forEach(rec => {
      rowCount++;

      if (rec.jv_debit > 0) {
        gst_dr += rec.jv_gst_amt;
        if (this.Record.jvh_gst && rec.jv_is_taxable && rec.jv_gst_amt <= 0) {
          isGstBlank = true;
        }
      }
      if (rec.jv_credit > 0) {
        gst_cr += rec.jv_gst_amt;
        if (this.Record.jvh_gst && rec.jv_is_taxable && rec.jv_gst_amt <= 0)
          isGstBlank = true;
      }

      if (rec.jv_debit <= 0 && rec.jv_credit <= 0) {
        isNegative = true;
      }
      _gst_amt = rec.jv_cgst_amt + rec.jv_sgst_amt + rec.jv_igst_amt;

      if (rec.jv_gst_amt != _gst_amt)
        isGstMismatch = true;

      if ((this.Record.jvh_gst && rec.jv_gst_amt <= 0) && (rec.jv_cgst_rate != 0 || rec.jv_sgst_rate != 0 || rec.jv_igst_rate != 0)) {
        isGstBlank = true;
      }
      if (this.Record.jvh_gst && rec.jv_is_gst_item && rec.jv_gst_amt <= 0) {
        isGstBlank = true;
      }

      //if (rec.jv_acc_code == '1105033' || rec.jv_acc_code == '1205030' || rec.jv_acc_code == '1105040' || rec.jv_acc_code == '1526' || rec.jv_acc_code == '1105111' || rec.jv_acc_code == '1205111') {

      if (this.gs.IsCourierCode(rec.jv_acc_code)) {
        Courier_Code_Found = true;
      }

      if (this.gs.IsIgstCode(rec.jv_acc_code, this.Record.jvh_date)) {
        Igst_Only_Code_Found = true;
      }


      //RCM-2
      if (rec.jv_is_rcm)
        IsRcmRecords = true;
      else
        IsNoRcmRecords = true;


    });

    if (rowCount <= 0) {
      bret = false;
      sError += " |No Rows to Save";
    }

    if (isGstBlank) {
      bret = false;
      sError += " |Invalid Gst for one or more records";
    }

    if (this.Record.jvh_igst_exception) {
      if (!Courier_Code_Found && !Igst_Only_Code_Found) {
        bret = false;
        sError += " |Invalid A/c Code selected for Courier/Frt IGST";
      }
      /*
      if (Code_Other_Than_Courier_Code_Found) {
        bret = false;
        sError += " |Only code 1205030/1105033/1105040/1526 can be used";
      }
      if (rowCount != 1) {
        bret = false;
        sError += " |Only one row can be entered";
      }
      */
    }



    if (Igst_Only_Code_Found) {
      if (this.Record.jvh_gst_type != 'INTER-STATE') {
        bret = false;
        sError += " | GST Type Should Be INTER-STATE";
      }
    }


    if (IsRcmRecords && IsNoRcmRecords) {
      bret = false;
      sError += " |Separate invoice required for RCM/Non-RCM Items";
    }

    if (this.Record.jvh_rc && !this.Record.jvh_gst) {
      bret = false;
      sError += " |Reverse Charge Invalid";
    }

    if (IsRcmRecords && !this.Record.jvh_rc) {
      bret = false;
      sError += " |Reverse Charge Invalid";
    }

    if (!IsRcmRecords && this.Record.jvh_rc) {
      bret = false;
      sError += " |Reverse Charge Invalid";
    }

    if (gst_dr != 0 && gst_cr != 0) {
      bret = false;
      sError += " |Debit and Credit GST not possible";
    }
    if (isGstMismatch) {
      bret = false;
      sError += " |GST Calculation Error, Pls ReCalculate";
    }
    if (isNegative) {
      bret = false;
      sError += " |Debit or Credit is <=0 ";

    }
    if (this.diff <= 0) {
      bret = false;
      sError += " | Total Amount is <= 0 ";
    }


    /*
    // Gst calculation is done individual row wise so this is not required
    if (this.Record.jvh_gst) {
      if (this.Record.jvh_gst_amt <= 0) {
        bret = false;
        sError += " | GST Amt not found";
      }
    }
    */

    if (!this.Record.jvh_gst) {
      if (this.Record.jvh_gst_amt != 0) {
        bret = false;
        sError += " | GST Amt Need To be Removed";
      }
      //SPECIAL ECONOMIC ZONE
      // Zero Rated Invoice Only for Sez Units
      if (this.subtype == 'AR') {

        if (this.gs.globalVariables.comp_code == "CPL") {

          if (this.Record.jvh_gst_amt <= 0 && !this.Record.jvh_sez && !this.Record.jvh_is_export) {
            bret = false;
            sError += " | Sez units only can generate Zero Rated Invoice";
          }



        }

      }

    }


    if (this.Record.jvh_gst) {
      if (this.Record.jvh_gst_type == "INTRA-STATE") {
        if (this.Record.jvh_igst_amt > 0) {
          bret = false;
          sError += " | Gst Invalid";
        }
      }
      if (this.Record.jvh_gst_type == "INTER-STATE") {
        if (this.Record.jvh_cgst_amt > 0 || this.Record.jvh_sgst_amt > 0) {
          bret = false;
          sError += " | Gst Invalid";
        }
      }
    }

    //FRTRATECHANGE
    if (this.Record.jvh_exwork) {
      bOk = false;
      if (this.Record.jvh_acc_code == '1105001' || this.Record.jvh_acc_code == '1205001' || this.Record.jvh_acc_code == '1305001' || this.Record.jvh_acc_code == '1405001' ||
        this.Record.jvh_acc_code == "1105111" || this.Record.jvh_acc_code == "1205111" || this.Record.jvh_acc_code == "1405111"
      )
        bOk = true;

      if (!bOk) {
        bret = false;
        sError += " | Invalid Party, Only Freight Charges Allowed for Ex-Works Invoices";
      }
    }

    if (bret) {
      this.Record.jvh_reference = this.Record.jvh_reference.toUpperCase().replace(' ', '');
    }

    if (!bret) {
      this.ErrorMessage = sError;
      alert(this.ErrorMessage);
    }
    return bret;
  }

  RefreshList(retdata: any) {

    if (this.RecordList == null)
      return;

    var REC = this.RecordList.find(rec => rec.jvh_pkid == this.Record.jvh_pkid);
    if (REC == null) {
      this.Record.jvh_vrno = retdata.jvh_vrno;
      this.Record.jvh_docno = retdata.jvh_docno;
      this.RecordList.push(this.Record);
    }
    else {
      REC.jvh_reference = this.Record.jvh_reference;
      REC.jvh_narration = this.Record.jvh_narration;
      REC.jvh_debit = this.Record.jvh_debit;
      REC.jvh_credit = this.Record.jvh_credit;
    }
  }

  onLostFocus(field: string) {
    if (field == 'jvh_cc_code') {
      this.SearchRecord('jvh_cc_code');
    }

    if (field == 'jvh_cc_category') {
      this.Record.jvh_cc_code = '';
      this.Record.jvh_cc_id = '';
      this.Record.jvh_cc_name = 'Invalid CostCenter';
      this.ChangeAccList();
    }

  }

  onFocusout(field: string, _content: any = null) {
    var oldChar2 = / /gi;//replace all blank space in a string
    if (field == 'jvh_reference') {
      if (this.type == 'PN' || this.type == 'PN-JV' || this.type == 'PN-RC') {
        this.Record.jvh_reference = this.Record.jvh_reference.replace(oldChar2, '').toUpperCase();
      }
      if (!this.gs.isBlank(this.Record.jvh_reference)) {
        this.IsDupliation(this.Record.jvh_reference);
      }
    }

    if (field == 'jvh_org_invno') {
      if (this.type == 'PN' || this.type == 'PN-JV' || this.type == 'PN-RC') {
        this.Record.jvh_org_invno = this.Record.jvh_org_invno.replace(oldChar2, '').toUpperCase();
      }
      if (!this.gs.isBlank(this.Record.jvh_org_invno)) {
        this.IsDupliation(this.Record.jvh_org_invno);
      }
    }

    if (field === 'jvh_reference_date') {
      if (this.type == 'PN' || this.type == 'PN-JV' || this.type == 'PN-RC') {
        if (!this.gs.isBlank(this.Record.jvh_date) && !this.gs.isBlank(this.Record.jvh_reference_date)) {
          this.IsDatesInSameMonth(this.Record.jvh_reference_date, _content);
        }
      }
    }

    if (field === 'jvh_org_invdt') {
      if (this.type == 'PN' || this.type == 'PN-JV' || this.type == 'PN-RC') {
        if (!this.gs.isBlank(this.Record.jvh_date) && !this.gs.isBlank(this.Record.jvh_org_invdt)) {
          this.IsDatesInSameMonth(this.Record.jvh_org_invdt, _content);
        }
      }
    }
  }

  OnFocus(field: string) {
    this.bChanged = false;
  }

  OnChange(field: string) {
    this.bChanged = true;
    if (field == 'jvh_sez') {
      this.Record.jvh_gst_type = this.gs.getGstType(this.Record.jvh_gstin, this.Record.jvh_state_code, this.Record.jvh_sez, this.Record.jvh_igst_exception);
    }
    if (field == 'jvh_igst_exception') {
      this.Record.jvh_gst_type = this.gs.getGstType(this.Record.jvh_gstin, this.Record.jvh_state_code, this.Record.jvh_sez, this.Record.jvh_igst_exception);
    }
  }


  OnBlur(field: string) {
    console.log('feild: ', field);
    if (field == 'jv_acc_name') {
      this.Recorddet.jv_acc_name = this.Recorddet.jv_acc_name.toUpperCase();
    }
    if (field == 'jvh_basic_frt') {
      this.Record.jvh_basic_frt = this.gs.roundNumber(this.Record.jvh_basic_frt, 2);
      this.Record.jvh_brok_amt = this.Record.jvh_basic_frt * this.Record.jvh_brok_per / 100;
      this.Record.jvh_brok_amt = this.gs.roundNumber(this.Record.jvh_brok_amt, 2);
    }
    if (field == 'jvh_brok_per') {
      this.Record.jvh_brok_per = this.gs.roundNumber(this.Record.jvh_brok_per, 2);
      this.Record.jvh_brok_amt = this.Record.jvh_basic_frt * this.Record.jvh_brok_per / 100;
      this.Record.jvh_brok_amt = this.gs.roundNumber(this.Record.jvh_brok_amt, 2);
    }
    if (field == 'jvh_gstin') {
      if (this.bChanged) {
        this.Record.jvh_gstin = this.Record.jvh_gstin.toUpperCase();
        if (this.Record.jvh_gstin.length == 15)
          this.Record.jvh_gst_type = this.gs.getGstType(this.Record.jvh_gstin, this.Record.jvh_state_code, this.Record.jvh_sez, this.Record.jvh_igst_exception);
      }
    }
    if (field == "jv_qty") {
      if (!this.bChanged)
        return;

      this.Recorddet.jv_qty = this.gs.roundNumber(this.Recorddet.jv_qty, 3);

      this.Recorddet.jv_ftotal = this.Recorddet.jv_qty * this.Recorddet.jv_rate;
      this.Recorddet.jv_ftotal = this.gs.roundNumber(this.Recorddet.jv_ftotal, 3);
      this.Recorddet.jv_total = this.Recorddet.jv_ftotal * this.Recorddet.jv_exrate;
      this.Recorddet.jv_total = this.gs.roundNumber(this.Recorddet.jv_total, 2);
      this.Recorddet.jv_taxable_amt = this.Recorddet.jv_total;
      this.FindRowTotal();

    }
    if (field == "jv_rate") {
      if (!this.bChanged)
        return;

      this.Recorddet.jv_rate = this.gs.roundNumber(this.Recorddet.jv_rate, 3);
      this.Recorddet.jv_ftotal = this.Recorddet.jv_qty * this.Recorddet.jv_rate;
      this.Recorddet.jv_ftotal = this.gs.roundNumber(this.Recorddet.jv_ftotal, 3);
      this.Recorddet.jv_total = this.Recorddet.jv_ftotal * this.Recorddet.jv_exrate;
      this.Recorddet.jv_total = this.gs.roundNumber(this.Recorddet.jv_total, 2);
      this.Recorddet.jv_taxable_amt = this.Recorddet.jv_total;
      this.FindRowTotal();

    }

    if (field == "jv_ftotal") {
      if (!this.bChanged)
        return;

      this.Recorddet.jv_ftotal = this.gs.roundNumber(this.Recorddet.jv_ftotal, 2);
      if (this.Recorddet.jv_rate > 0) {
        this.Recorddet.jv_rate = this.Recorddet.jv_ftotal / this.Recorddet.jv_qty;
        this.Recorddet.jv_rate = this.gs.roundNumber(this.Recorddet.jv_rate, 3);
      }

      this.Recorddet.jv_total = this.Recorddet.jv_ftotal * this.Recorddet.jv_exrate;
      this.Recorddet.jv_total = this.gs.roundNumber(this.Recorddet.jv_total, 2);
      this.Recorddet.jv_taxable_amt = this.Recorddet.jv_total;
      this.FindRowTotal();
    }
    if (field == "jv_exrate") {
      if (!this.bChanged)
        return;
      this.Recorddet.jv_exrate = this.gs.roundNumber(this.Recorddet.jv_exrate, 5);
      this.Recorddet.jv_total = this.Recorddet.jv_ftotal * this.Recorddet.jv_exrate;
      this.Recorddet.jv_total = this.gs.roundNumber(this.Recorddet.jv_total, 2);
      this.Recorddet.jv_taxable_amt = this.Recorddet.jv_total;
      this.FindRowTotal();
    }

    if (field == "jv_total") {
      if (!this.bChanged)
        return;
      this.Recorddet.jv_total = this.gs.roundNumber(this.Recorddet.jv_total, 2);
      if (this.Recorddet.jv_exrate > 0) {
        this.Recorddet.jv_ftotal = this.Recorddet.jv_total / this.Recorddet.jv_exrate;
        this.Recorddet.jv_ftotal = this.gs.roundNumber(this.Recorddet.jv_ftotal, 2);
        this.Recorddet.jv_taxable_amt = this.Recorddet.jv_total;

        if (this.Recorddet.jv_rate > 0) {
          this.Recorddet.jv_rate = this.Recorddet.jv_ftotal / this.Recorddet.jv_qty;
          this.Recorddet.jv_rate = this.gs.roundNumber(this.Recorddet.jv_rate, 3);
        }

        this.FindRowTotal();
      }
    }

    if (field == "jv_taxable_amt") {
      if (!this.bChanged)
        return;
      this.Recorddet.jv_taxable_amt = this.gs.roundNumber(this.Recorddet.jv_taxable_amt, 2);
      this.FindRowTotal();
    }

    if (field == 'jv_tds_rate' || field == 'jv_ftotal' || field == 'jv_total' || field == 'jv_exrate') {
      if (this.Recorddet.jv_tds_rate > 0) {
        this.Recorddet.jv_tds_gross_amt = (this.Recorddet.jv_total / this.Recorddet.jv_tds_rate) * 100;
        this.Recorddet.jv_tds_gross_amt = this.gs.roundNumber(this.Recorddet.jv_tds_gross_amt, 2);
      }
      else
        this.Recorddet.jv_tds_gross_amt = this.gs.roundNumber(this.Recorddet.jv_tds_gross_amt, 2);
    }


    if (field == 'jv_bank') {
      this.Recorddet.jv_bank = this.Recorddet.jv_bank.toUpperCase();
    }
    if (field == 'jv_branch') {
      this.Recorddet.jv_branch = this.Recorddet.jv_branch.toUpperCase();
    }
    if (field == 'jv_pay_reason') {
      this.Recorddet.jv_pay_reason = this.Recorddet.jv_pay_reason.toUpperCase();
    }
    if (field == 'jv_supp_docs') {
      this.Recorddet.jv_supp_docs = this.Recorddet.jv_supp_docs.toUpperCase();
    }
    if (field == 'jv_paid_to') {
      this.Recorddet.jv_paid_to = this.Recorddet.jv_paid_to.toUpperCase();
    }
    if (field == 'jv_remarks') {
      this.Recorddet.jv_remarks = this.Recorddet.jv_remarks.toUpperCase();
    }
    if (field == 'searchstring') {
      this.searchstring = this.searchstring.toUpperCase().trim();
    }
  }

  FindRowTotal() {
    let namt: number = 0;

    if (this.Record.jvh_gst) {
      if (this.Recorddet.jv_is_taxable) {
        if (this.Record.jvh_gst_type == "INTRA-STATE") {
          namt = this.Recorddet.jv_taxable_amt * this.Recorddet.jv_cgst_rate / 100;
          this.Recorddet.jv_cgst_amt = this.gs.roundNumber(namt, 2);
          namt = this.Recorddet.jv_taxable_amt * this.Recorddet.jv_sgst_rate / 100;
          this.Recorddet.jv_sgst_amt = this.gs.roundNumber(namt, 2);
          this.Recorddet.jv_igst_amt = 0;
        }
        if (this.Record.jvh_gst_type == "INTER-STATE") {
          namt = this.Recorddet.jv_taxable_amt * this.Recorddet.jv_igst_rate / 100;
          this.Recorddet.jv_igst_amt = this.gs.roundNumber(namt, 2);
          this.Recorddet.jv_cgst_amt = 0;
          this.Recorddet.jv_sgst_amt = 0;
        }
      }
      else {
        this.Recorddet.jv_cgst_amt = 0;
        this.Recorddet.jv_sgst_amt = 0;
        this.Recorddet.jv_igst_amt = 0;
      }
    }
    else {
      this.Recorddet.jv_cgst_amt = 0;
      this.Recorddet.jv_sgst_amt = 0;
      this.Recorddet.jv_igst_amt = 0;
    }
  }

  Close() {
    this.gs.ClosePage('home');
  }


  // Detail Handling
  ActionHandlerDetail(action: string, rec: Ledgert) {
    if (this.ErrorMessage.indexOf("Transactions Locked") < 0 && this.ErrorMessage.indexOf("Cannot Edit") < 0)
      this.ErrorMessage = '';
    if (action == 'LIST') {
      this.DetailTab = 'LIST';
      this.modeDetail = '';
    }
    else if (action === 'ADD') {
      if (this.editdoc == 'Y') {
        if (this.Record.jvh_cc_code.trim().length <= 0) {
          alert("Pls enter CC Code");
          return;
        }
        if (this.type == 'PN') {
          if (this.Record.jvh_cc_category != 'MBL SEA EXPORT' && this.Record.jvh_cc_category != 'MBL SEA IMPORT' && this.Record.jvh_cc_category != 'MAWB AIR EXPORT' && this.Record.jvh_cc_category != 'MAWB AIR IMPORT' && this.Record.jvh_cc_category != 'GENERAL JOB' && this.Record.jvh_cc_category != 'NA') {
            alert("Invalid Document Type");
            return
          }
        }
      }
      this.DetailTab = 'DETAILS';
      this.modeDetail = 'ADD';
      this.NewRecordDetail();
    }
    else if (action === 'EDIT') {
      this.DetailTab = 'DETAILS';
      this.modeDetail = 'EDIT';
      this.LoadDetail(rec);
    }
  }


  NewRecordDetail() {
    this.Recorddet = new Ledgert;
    this.Recorddet.jv_pkid = this.gs.getGuid();

    this.Recorddet.jv_acc_id = '';
    this.Recorddet.jv_acc_code = '';
    this.Recorddet.jv_acc_name = '';
    this.Recorddet.jv_acc_main_code = '';
    this.Recorddet.jv_acc_type_name = '';

    this.Recorddet.jv_curr_id = this.Record.jvh_curr_id;
    this.Recorddet.jv_curr_code = this.Record.jvh_curr_code;
    this.Recorddet.jv_curr_name = this.Record.jvh_curr_name;
    this.Recorddet.jv_exrate = this.Record.jvh_exrate;

    this.Recorddet.jv_qty = 0;
    this.Recorddet.jv_rate = 0;

    this.Recorddet.jv_debit = 0;
    this.Recorddet.jv_credit = 0;

    this.Recorddet.jv_ftotal = 0;
    this.Recorddet.jv_total = 0;

    this.Recorddet.jv_taxable_amt = 0;



    this.Recorddet.jv_is_taxable = false;
    this.Recorddet.jv_is_gst_item = false;
    //RCM-3
    this.Recorddet.jv_is_rcm = false;

    this.Recorddet.jv_cgst_rate = 0;
    this.Recorddet.jv_sgst_rate = 0;
    this.Recorddet.jv_igst_rate = 0;

    this.Recorddet.jv_cgst_amt = 0;
    this.Recorddet.jv_sgst_amt = 0;
    this.Recorddet.jv_igst_amt = 0;
    this.Recorddet.jv_gst_amt = 0;

    this.Recorddet.jv_net_total = 0;


    this.Recorddet.jv_drcr = this.detaildrcr;


    this.Recorddet.jv_doc_type = 'NA';
    this.Recorddet.jv_bank = '';
    this.Recorddet.jv_branch = '';
    this.Recorddet.jv_due_date = '';

    this.Recorddet.jv_pay_reason = '';
    this.Recorddet.jv_supp_docs = '';
    this.Recorddet.jv_paid_to = '';
    this.Recorddet.jv_remarks = '';


    this.Recorddet.jv_sac_id = '';
    this.Recorddet.jv_sac_code = '';

    this.Recorddet.jv_pan_id = '';
    this.Recorddet.jv_pan_code = '';
    this.Recorddet.jv_pan_name = '';
    this.Recorddet.jv_tds_rate = 0;
    this.Recorddet.jv_tds_gross_amt = 0;


    this.Recorddet.jv_gst_edited = false;


    this.CCList = new Array<CostCentert>();
    this.PendingListRecords = new Array<pendinglist>();

    this.InitLov('DETAIL');

    this.CURRECORD.id = this.Record.jvh_curr_id;
    this.CURRECORD.code = this.Record.jvh_curr_code;
    this.CURRECORD.name = this.Record.jvh_curr_code;

    this.Recorddet.jv_exrate = this.Record.jvh_exrate;

    this.ChangeAccList();

  }

  LoadDetail(_Record: Ledgert) {
    this.Recorddet = new Ledgert;

    this.Recorddet.jv_pkid = _Record.jv_pkid;

    this.Recorddet.jv_acc_id = _Record.jv_acc_id;
    this.Recorddet.jv_acc_code = _Record.jv_acc_code;
    this.Recorddet.jv_acc_name = _Record.jv_acc_name;
    this.Recorddet.jv_acc_main_code = _Record.jv_acc_main_code;
    this.Recorddet.jv_acc_type_name = _Record.jv_acc_type_name;

    this.Recorddet.jv_acc_against_invoice = _Record.jv_acc_against_invoice;
    this.Recorddet.jv_acc_cost_centre = _Record.jv_acc_cost_centre;
    this.Recorddet.jv_is_taxable = _Record.jv_is_taxable;

    //RCM-4
    this.Recorddet.jv_is_rcm = _Record.jv_is_rcm;

    this.Recorddet.jv_curr_id = _Record.jv_curr_id;
    this.Recorddet.jv_curr_code = _Record.jv_curr_code;

    this.Recorddet.jv_cntr_type_id = _Record.jv_cntr_type_id;
    this.Recorddet.jv_cntr_type_code = _Record.jv_cntr_type_code;

    this.Recorddet.jv_qty = _Record.jv_qty;
    this.Recorddet.jv_rate = _Record.jv_rate;

    this.Recorddet.jv_drcr = _Record.jv_drcr;
    this.Recorddet.jv_ftotal = _Record.jv_ftotal;
    this.Recorddet.jv_exrate = _Record.jv_exrate;
    this.Recorddet.jv_total = _Record.jv_total;

    this.Recorddet.jv_taxable_amt = _Record.jv_taxable_amt;



    this.Recorddet.jv_cgst_rate = _Record.jv_cgst_rate;
    this.Recorddet.jv_cgst_amt = _Record.jv_cgst_amt;

    this.Recorddet.jv_sgst_rate = _Record.jv_sgst_rate;
    this.Recorddet.jv_sgst_amt = _Record.jv_sgst_amt;

    this.Recorddet.jv_igst_rate = _Record.jv_igst_rate;
    this.Recorddet.jv_igst_amt = _Record.jv_igst_amt;

    this.Recorddet.jv_sac_id = _Record.jv_sac_id;
    this.Recorddet.jv_sac_code = _Record.jv_sac_code;


    this.Recorddet.jv_doc_type = _Record.jv_doc_type;
    this.Recorddet.jv_bank = _Record.jv_bank;
    this.Recorddet.jv_branch = _Record.jv_branch;
    this.Recorddet.jv_chqno = _Record.jv_chqno;
    this.Recorddet.jv_due_date = _Record.jv_due_date;

    this.Recorddet.jv_pay_reason = _Record.jv_pay_reason;
    this.Recorddet.jv_supp_docs = _Record.jv_supp_docs;
    this.Recorddet.jv_paid_to = _Record.jv_paid_to;
    this.Recorddet.jv_remarks = _Record.jv_remarks;

    this.Recorddet.jv_gst_edited = _Record.jv_gst_edited;

    this.Recorddet.jv_pan_id = _Record.jv_pan_id;
    this.Recorddet.jv_pan_code = _Record.jv_pan_code;
    this.Recorddet.jv_pan_name = _Record.jv_pan_name;

    this.Recorddet.jv_tds_rate = _Record.jv_tds_rate;
    this.Recorddet.jv_tds_gross_amt = _Record.jv_tds_gross_amt;


    this.InitLov('DETAIL');

    this.ACCRECORD.id = this.Recorddet.jv_acc_id;
    this.ACCRECORD.code = this.Recorddet.jv_acc_code;
    this.ACCRECORD.name = this.Recorddet.jv_acc_name;

    this.CURRECORD.id = this.Recorddet.jv_curr_id;
    this.CURRECORD.code = this.Recorddet.jv_curr_code;

    this.SACRECORD.id = this.Recorddet.jv_sac_id;
    this.SACRECORD.code = this.Recorddet.jv_sac_code;

    this.CNTRTYPERECORD.id = this.Recorddet.jv_cntr_type_id;
    this.CNTRTYPERECORD.code = this.Recorddet.jv_cntr_type_code;

    this.PANRECORD.id = this.Recorddet.jv_pan_id;
    this.PANRECORD.code = this.Recorddet.jv_pan_code;
    this.PANRECORD.name = this.Recorddet.jv_pan_name;


    this.CCList = this.Record.CostCenterList.filter(rec => rec.ct_jv_id == _Record.jv_pkid);

    this.ChangeAccList();

    this.PendingListRecords = new Array<pendinglist>();
  }

  LoadPendingList(content: any) {


    this.ErrorMessage = '';
    if (this.Recorddet.jv_acc_against_invoice == "N") {
      this.ErrorMessage = 'Allocation option not set for this account';
      return;
    }
    if (this.Recorddet.jv_acc_against_invoice == "D" && this.Recorddet.jv_drcr == "DR") {
      this.ErrorMessage = 'Only Credit Entry can be Allocated';
      return;
    }
    if (this.Recorddet.jv_acc_against_invoice == "C" && this.Recorddet.jv_drcr == "CR") {
      this.ErrorMessage = 'Only Debit Entry can be Allocated';
      return;
    }
    if (this.Recorddet.jv_total <= 0) {
      this.ErrorMessage = 'Amount is not Entered';
      return;
    }

    let SearchData = {
      jvhid: this.pkid,
      jvid: this.Recorddet.jv_pkid,
      accid: this.Recorddet.jv_acc_id,
      type: "",
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code
    };

    if (this.Recorddet.jv_drcr == "DR")
      SearchData.type = "DR";
    if (this.Recorddet.jv_drcr == "CR")
      SearchData.type = "CR";

    this.ErrorMessage = '';
    this.InfoMessage = '';
    this.loading = true;
    this.mainService.GetPendingList(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.PendingListRecords = response.list;
        this.open(content);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  Ok() {
    let bok = true;

    this.ErrorMessage = '';


    if (this.Recorddet.jv_acc_id == null) {
      this.ErrorMessage = 'A/c code Cannot Be Blank';
      return;
    }

    if (this.Recorddet.jv_acc_id == '') {
      this.ErrorMessage = 'A/c code Cannot Be Blank';
      return;
    }

    // disabled for time being. if anyone requests we can provide
    // if (!this.gs.IsBranchWiseCodeOK(this.gs.globalVariables.branch_type, this.Recorddet.jv_acc_code, this.Recorddet.jv_acc_main_code)) {
    //   this.ErrorMessage = 'Invalid Sea/Air Code';
    //   return;
    // }


    if (this.Recorddet.jv_drcr == 'CR') {
      if (this.gs.IsTdsPayableCode(this.Recorddet.jv_acc_code)) {
        if (this.Recorddet.jv_pan_id.toString() == '' && this.Recorddet.jv_tds_rate != 20) {
          this.ErrorMessage = 'Invalid Pan | Tds% ';
          alert(this.ErrorMessage);
          return;
        }
        if (this.Recorddet.jv_tds_rate <= 0) {
          this.ErrorMessage = 'Invalid Tds% ';
          alert(this.ErrorMessage);
          return;
        }
      }
    }

    if (this.Recorddet.jv_drcr == 'DR') {
      //if (  this.Recorddet.jv_acc_code == 'TDS' || this.Recorddet.jv_acc_code == 'TDSPAID') {
      if (this.gs.isTdsPaidAccount(this.Recorddet.jv_acc_code)) {
        if (this.Recorddet.jv_tan_id.toString() == '' || this.Recorddet.jv_tan_party_id.toString() == '' || this.Recorddet.jv_gross_bill_amt <= 0) {
          this.ErrorMessage = 'Invalid Tan / Tan Party / Gross Bill Amt ';
          alert(this.ErrorMessage);
          return;
        }
      }
    }


    if ((this.type == "PN-JV" || this.type == "PN-RC") && this.Recorddet.jv_drcr == "DR") {
      if (this.Recorddet.jv_acc_type_name == 'DIRECT INCOME' || this.Recorddet.jv_acc_type_name == 'DIRECT EXPENSE' || this.Recorddet.jv_acc_type_name == 'INDIRECT INCOME' || this.Recorddet.jv_acc_type_name == 'INDIRECT EXPENSE') {
        if (this.Recorddet.jv_paid_to.toString().trim().length <= 0) {
          this.ErrorMessage = 'Paid to cannot be blank';
          alert(this.ErrorMessage);
          return;
        }
        if (this.Recorddet.jv_pay_reason.toString().trim().length <= 0) {
          this.ErrorMessage = 'Pay Reason cannot be blank';
          alert(this.ErrorMessage);
          return;
        }
      }
    }


    if (this.Recorddet.jv_qty <= 0) {
      this.ErrorMessage = 'Invalid Qty';
      return;
    }
    if (this.Recorddet.jv_rate <= 0) {
      this.ErrorMessage = 'Invalid Rate';
      return;
    }
    if (this.Recorddet.jv_ftotal <= 0 || this.Recorddet.jv_total <= 0) {
      this.ErrorMessage = 'Invalid Total';
      return;
    }

    if (this.Recorddet.jv_curr_id == '') {
      this.ErrorMessage = 'Invalid Currency';
      return;
    }


    if (this.Recorddet.jv_exrate <= 0) {
      this.ErrorMessage = 'Invalid Ex.Rate';
      return;
    }

    let ccamt: number = 0;
    let iscc: Boolean = false;

    if (this.Record.jvh_cc_category == 'GENERAL JOB' || this.Record.jvh_cc_category == 'NA') {
      if (this.Recorddet.jv_acc_cost_centre == "Y") {
        iscc = true;
        if (this.CCList.length <= 0) {
          this.ErrorMessage = 'Cost Center Not Allocated';
          return;
        }
        this.CCList.forEach(rec => {
          ccamt += rec.ct_amount;
          ccamt = this.gs.roundNumber(ccamt, 2);
          if (rec.ct_cost_name == 'Invalid Cost Center Code') {
            this.ErrorMessage = 'Cost Center Not Allocated';
          }
          // newly added to check cost center mismatches
          if (this.Record.jvh_cc_category == 'NA') {
            if (this.gs.IsMainCodeAndCostCenterOK(this.Recorddet.jv_acc_main_code, rec.ct_category) != "") {
              this.ErrorMessage = 'selected cost center ' + rec.ct_category + ' cannot be used with this a/c code';
            }
          }
        });
      }
    }


    if (this.ErrorMessage != '') {

      return;
    }


    if (iscc) {
      if (ccamt != this.Recorddet.jv_total) {
        this.ErrorMessage = 'Amount mismatch in cost center allocation';
        return;
      }
    }


    if (!this.Recorddet.jv_is_taxable) {
      if (this.subtype == 'AR')
        this.Recorddet.jv_taxable_amt = 0;
      if (this.subtype == 'AP') {
        if (this.gs.isZero(this.Recorddet.jv_cgst_rate) && this.gs.isZero(this.Recorddet.jv_sgst_rate) && this.gs.isZero(this.Recorddet.jv_igst_rate))
          this.Recorddet.jv_taxable_amt = 0;
      }
    }


    if (this.Record.jvh_gst) {

      if (this.Recorddet.jv_is_taxable) {

        if (this.Recorddet.jv_taxable_amt <= 0) {
          this.ErrorMessage = 'Invalid Taxable Amount';
          return;
        }
        // Check GST Amt And Rate - INTRA-STATE
        if (this.Record.jvh_gst_type == "INTRA-STATE") {
          if (this.Recorddet.jv_cgst_amt <= 0 || this.Recorddet.jv_sgst_amt <= 0 || this.Recorddet.jv_cgst_rate <= 0 || this.Recorddet.jv_sgst_rate <= 0) {
            this.ErrorMessage = 'Invalid CGST/SGST Amt/Rate';
            return;
          }
        }
        // Check GST Amt And Rate - INTER-STATE
        if (this.Record.jvh_gst_type == "INTER-STATE") {
          if (this.Recorddet.jv_igst_amt <= 0 || this.Recorddet.jv_igst_rate <= 0) {
            this.ErrorMessage = 'Invalid IGST Amt/Rate';
            return;
          }
        }
        if (this.Record.jvh_gst_type == "INTER-STATE") {
          if (this.Recorddet.jv_cgst_amt != 0 || this.Recorddet.jv_sgst_amt != 0 || this.Recorddet.jv_cgst_rate != 0 || this.Recorddet.jv_sgst_rate != 0) {
            this.ErrorMessage = 'Invalid CGST/SGST Amt/Rate';
            return;
          }
        }
        if (this.Record.jvh_gst_type == "INTRA-STATE") {
          if (this.Recorddet.jv_igst_amt != 0 || this.Recorddet.jv_igst_rate != 0) {
            this.ErrorMessage = 'Invalid IGST';
            return;
          }
        }
        // Not Taxable
        if (!this.Recorddet.jv_is_taxable) {
          if (this.Recorddet.jv_cgst_amt != 0 || this.Recorddet.jv_sgst_amt != 0 || this.Recorddet.jv_igst_amt != 0 || this.Recorddet.jv_cgst_rate != 0 || this.Recorddet.jv_sgst_rate != 0 || this.Recorddet.jv_igst_rate != 0) {
            this.ErrorMessage = 'GST Amt/Rate Should Be Blank';
            return;
          }
        }
      }
    }

    // No GST
    if (!this.Record.jvh_gst) {
      if (this.Recorddet.jv_is_taxable) {
        if (this.Recorddet.jv_cgst_amt != 0 || this.Recorddet.jv_sgst_amt != 0 || this.Recorddet.jv_igst_amt != 0) {
          this.ErrorMessage = 'GST Amt/Rate Should Be Blank';
          return;
        }
      }
      if (!this.Recorddet.jv_is_taxable) {
        if (this.Recorddet.jv_cgst_amt != 0 || this.Recorddet.jv_sgst_amt != 0 || this.Recorddet.jv_igst_amt != 0) {
          this.ErrorMessage = 'GST Amt/Rate Should Be Blank';
          return;
        }
      }
    }


    if (this.Recorddet.jv_drcr == 'DR') {
      if (this.gs.IsWrongDrCode(this.Recorddet.jv_acc_code)) {
        this.ErrorMessage = this.Recorddet.jv_acc_code + ' is debited only when transferred to HO, continue with debit balance?';
        if (!confirm(this.ErrorMessage))
          return;
      }
    }





    this.Recorddet.jv_qty = this.Recorddet.jv_qty;
    this.Recorddet.jv_rate = this.Recorddet.jv_rate;

    if (this.Recorddet.jv_drcr == "DR") {
      this.Recorddet.jv_row_type = 'DR-LEDGER';
      this.Recorddet.jv_debit = this.Recorddet.jv_total;
      this.Recorddet.jv_credit = 0;
    }
    if (this.Recorddet.jv_drcr == "CR") {
      this.Recorddet.jv_row_type = 'CR-LEDGER';
      this.Recorddet.jv_debit = 0;
      this.Recorddet.jv_credit = this.Recorddet.jv_total;
    }
    this.Recorddet.jv_gst_amt = this.Recorddet.jv_cgst_amt + this.Recorddet.jv_sgst_amt + this.Recorddet.jv_igst_amt;
    if (this.Record.jvh_rc)
      this.Recorddet.jv_net_total = this.Recorddet.jv_total;
    else
      this.Recorddet.jv_net_total = this.Recorddet.jv_total + this.Recorddet.jv_gst_amt;

    if (this.modeDetail == 'ADD') {
      this.Record.LedgerList.push(this.Recorddet);
    }
    if (this.modeDetail == 'EDIT') {
      var REC = this.Record.LedgerList.find(rec => rec.jv_pkid == this.Recorddet.jv_pkid);
      REC.jv_acc_id = this.Recorddet.jv_acc_id;
      REC.jv_acc_code = this.Recorddet.jv_acc_code;
      REC.jv_acc_name = this.Recorddet.jv_acc_name;
      REC.jv_acc_main_code = this.Recorddet.jv_acc_main_code;
      REC.jv_acc_type_name = this.Recorddet.jv_acc_type_name;

      REC.jv_acc_against_invoice = this.Recorddet.jv_acc_against_invoice;   // Against Invoice
      REC.jv_acc_cost_centre = this.Recorddet.jv_acc_cost_centre;      //  Cost Center
      REC.jv_is_taxable = this.Recorddet.jv_is_taxable;


      //RCM-5
      REC.jv_is_rcm = this.Recorddet.jv_is_rcm;

      REC.jv_is_gst_item = this.Recorddet.jv_is_gst_item;

      REC.jv_curr_id = this.Recorddet.jv_curr_id;
      REC.jv_curr_code = this.Recorddet.jv_curr_code;

      REC.jv_sac_id = this.Recorddet.jv_sac_id;
      REC.jv_sac_code = this.Recorddet.jv_sac_code;

      REC.jv_cntr_type_id = this.Recorddet.jv_cntr_type_id;
      REC.jv_cntr_type_code = this.Recorddet.jv_cntr_type_code;

      REC.jv_qty = this.Recorddet.jv_qty;
      REC.jv_rate = this.Recorddet.jv_rate;

      REC.jv_drcr = this.Recorddet.jv_drcr;
      REC.jv_ftotal = this.Recorddet.jv_ftotal;
      REC.jv_exrate = this.Recorddet.jv_exrate;
      REC.jv_total = this.Recorddet.jv_total;
      REC.jv_taxable_amt = this.Recorddet.jv_taxable_amt;

      REC.jv_cgst_rate = this.Recorddet.jv_cgst_rate;
      REC.jv_cgst_amt = this.Recorddet.jv_cgst_amt;
      REC.jv_sgst_rate = this.Recorddet.jv_sgst_rate;
      REC.jv_sgst_amt = this.Recorddet.jv_sgst_amt;

      REC.jv_igst_rate = this.Recorddet.jv_igst_rate;
      REC.jv_igst_amt = this.Recorddet.jv_igst_amt;

      REC.jv_gst_amt = REC.jv_cgst_amt + REC.jv_sgst_amt + REC.jv_igst_amt;
      REC.jv_net_total = this.Recorddet.jv_total + REC.jv_gst_amt;

      REC.jv_gst_edited = this.Recorddet.jv_gst_edited;



      if (REC.jv_drcr == "DR") {
        REC.jv_row_type = 'DR-LEDGER';
        REC.jv_debit = REC.jv_total;
        REC.jv_credit = 0;
      }
      if (REC.jv_drcr == "CR") {
        REC.jv_row_type = 'CR-LEDGER';
        REC.jv_debit = 0;
        REC.jv_credit = REC.jv_total;
      }

      REC.jv_doc_type = this.Recorddet.jv_doc_type;
      REC.jv_bank = this.Recorddet.jv_bank;
      REC.jv_branch = this.Recorddet.jv_branch;
      REC.jv_chqno = this.Recorddet.jv_chqno;
      REC.jv_due_date = this.Recorddet.jv_due_date;

      REC.jv_pay_reason = this.Recorddet.jv_pay_reason;
      REC.jv_supp_docs = this.Recorddet.jv_supp_docs;
      REC.jv_paid_to = this.Recorddet.jv_paid_to;
      REC.jv_remarks = this.Recorddet.jv_remarks;

      REC.jv_pan_id = this.Recorddet.jv_pan_id;
      REC.jv_pan_code = this.Recorddet.jv_pan_code;
      REC.jv_pan_name = this.Recorddet.jv_pan_name;

      REC.jv_tds_rate = this.Recorddet.jv_tds_rate;
      REC.jv_tds_gross_amt = this.Recorddet.jv_tds_gross_amt;



    }

    // CostCenter Processing
    var i;
    for (i = this.Record.CostCenterList.length - 1; i >= 0; i -= 1) {
      if (this.Record.CostCenterList[i].ct_jv_id === this.Recorddet.jv_pkid) {
        this.Record.CostCenterList.splice(i, 1);
      }
    }

    let iCtr: number = 0;

    if (this.Record.jvh_cc_category == 'GENERAL JOB' || this.Record.jvh_cc_category == 'NA') {
      this.CCList.forEach(rec => {
        iCtr++;
        rec.ct_ctr = iCtr;
        rec.ct_jv_id = this.Recorddet.jv_pkid;
        rec.ct_acc_id = this.Recorddet.jv_acc_id;
        this.Record.CostCenterList.push(rec);
      });
    }



    this.FindTotal();

    if (this.modeDetail == 'ADD') {
      this.ActionHandlerDetail("ADD", null);
    }
    if (this.modeDetail == 'EDIT') {
      this.ActionHandlerDetail("LIST", null);
    }

  }

  GstCheckBox() {
    this.FindTotal();
  }

  RcCheckBox() {
    this.FindTotal();
  }

  FindTotal() {

    let gst_drcr: string = '';


    let ftotamt_dr = 0;
    let ftotamt_cr = 0;
    let ftotamt = 0;

    let fcgstamt = 0;
    let fsgstamt = 0;
    let figstamt = 0;
    let fgstamt = 0;
    let fnetamt = 0;

    let totamt_dr = 0;
    let totamt_cr = 0;

    let totamt = 0;
    let cgstamt = 0;
    let sgstamt = 0;
    let igstamt = 0;
    let gstamt = 0;
    let netamt = 0;

    let total_debit: number = 0;
    let total_credit: number = 0;


    this.diff = 0;

    this.Record.LedgerList.forEach(rec => {

      total_debit += rec.jv_debit;
      total_credit += rec.jv_credit;

      rec.jv_cgst_famt = this.gs.roundNumber(rec.jv_cgst_amt / this.Record.jvh_exrate, 2);
      rec.jv_sgst_famt = this.gs.roundNumber(rec.jv_sgst_amt / this.Record.jvh_exrate, 2);
      rec.jv_igst_famt = this.gs.roundNumber(rec.jv_igst_amt / this.Record.jvh_exrate, 2);
      rec.jv_gst_famt = rec.jv_cgst_famt + rec.jv_sgst_famt + rec.jv_igst_famt;

      rec.jv_gst_rate = rec.jv_cgst_rate + rec.jv_sgst_rate + rec.jv_igst_rate;

      if (this.Record.jvh_curr_id == rec.jv_curr_id)
        rec.jv_total_fc = rec.jv_ftotal;
      else
        rec.jv_total_fc = this.gs.roundNumber(rec.jv_total / this.Record.jvh_exrate, 2);

      if (!this.Record.jvh_rc)
        rec.jv_net_ftotal = rec.jv_total_fc + rec.jv_gst_famt;

      rec.jv_net_total = rec.jv_total;
      if (!this.Record.jvh_rc)
        rec.jv_net_total = rec.jv_total + rec.jv_gst_amt;

      cgstamt += rec.jv_cgst_amt;
      sgstamt += rec.jv_sgst_amt;
      igstamt += rec.jv_igst_amt;
      gstamt += rec.jv_gst_amt;


      fcgstamt += rec.jv_cgst_famt;
      fsgstamt += rec.jv_sgst_famt;
      figstamt += rec.jv_igst_famt;
      fgstamt += rec.jv_gst_famt;

      if (rec.jv_debit > 0) {
        ftotamt_dr += rec.jv_total_fc;
        totamt_dr += rec.jv_total;
        if (rec.jv_gst_amt != 0)
          gst_drcr = 'DR';
      }
      if (rec.jv_credit > 0) {
        ftotamt_cr += rec.jv_total_fc;
        totamt_cr += rec.jv_total;
        if (rec.jv_gst_amt != 0)
          gst_drcr = 'CR';
      }
    });

    // Foreign Currency
    if (this.headerdrcr == "DR") {
      this.Record.jvh_tot_famt = ftotamt_cr - ftotamt_dr;
    }
    if (this.headerdrcr == "CR") {
      this.Record.jvh_tot_famt = ftotamt_dr - ftotamt_cr;
    }

    this.Record.jvh_cgst_famt = fcgstamt;
    this.Record.jvh_sgst_famt = fsgstamt;
    this.Record.jvh_igst_famt = figstamt;
    this.Record.jvh_gst_famt = fgstamt;

    if (this.Record.jvh_rc)
      this.Record.jvh_net_famt = this.Record.jvh_tot_famt;
    else
      this.Record.jvh_net_famt = this.Record.jvh_tot_famt + fgstamt;


    // Local Currency
    if (this.headerdrcr == "DR") {
      this.Record.jvh_tot_amt = totamt_cr - totamt_dr;
    }
    if (this.headerdrcr == "CR") {
      this.Record.jvh_tot_amt = totamt_dr - totamt_cr;
    }

    this.Record.jvh_cgst_amt = cgstamt;
    this.Record.jvh_sgst_amt = sgstamt;
    this.Record.jvh_igst_amt = igstamt;
    this.Record.jvh_gst_amt = gstamt;
    if (this.Record.jvh_rc)
      this.Record.jvh_net_amt = this.Record.jvh_tot_amt;
    else
      this.Record.jvh_net_amt = this.Record.jvh_tot_amt + gstamt;

    // Local Currency

    this.Record.jvh_debit = total_debit;
    this.Record.jvh_credit = total_credit;

    if (this.headerdrcr == "DR")
      this.diff = (total_credit - total_debit);
    if (this.headerdrcr == "CR")
      this.diff = (total_debit - total_credit);

    //If Not Reverse Charge
    if (!this.Record.jvh_rc) {
      this.diff = this.diff + gstamt;
    }
    this.Record.jvh_diff = this.diff;
  }

  PendingListOkSelected(sAction: string) {
    this.ProcessPendingList = true;
    this.modal.close();
  }
  open(content: any) {
    this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
  }


  SearchRecord(controlname: string) {

    this.loading = true;

    let SearchData = {
      table: '',
      pkid: '',
      comp_code: '',
      branch_code: '',
      type: '',
      year: '',
      searchstring: '',
    };
    if (controlname == 'taxcode') {
      SearchData.table = 'acctm';
      SearchData.pkid = this.Recorddet.jv_acc_id;
    }
    if (controlname == 'jvh_cc_code') {
      this.cc_lock_status = '';
      SearchData.table = 'costcenterm';
      SearchData.type = this.Record.jvh_cc_category;
      SearchData.comp_code = this.gs.globalVariables.comp_code;
      SearchData.branch_code = this.gs.globalVariables.branch_code;
      SearchData.year = this.gs.globalVariables.year_code;
      SearchData.searchstring = this.Record.jvh_cc_code;
    }


    this.ErrorMessage = '';
    this.gs.SearchRecord(SearchData)
      .subscribe(response => {
        this.loading = false;

        if (controlname == 'taxcode') {
          this.Recorddet.jv_sac_id = '';
          this.Recorddet.jv_sac_name = '';

          this.Recorddet.jv_cgst_rate = 0;
          this.Recorddet.jv_sgst_rate = 0;
          this.Recorddet.jv_igst_rate = 0;

          this.Recorddet.jv_cgst_amt = 0;
          this.Recorddet.jv_sgst_amt = 0;
          this.Recorddet.jv_igst_amt = 0;

          this.Recorddet.jv_is_gst_item = false;

          this.ErrorMessage = '';

          if (this.Recorddet.jv_taxable_amt <= 0) {
            this.Recorddet.jv_taxable_amt = this.Recorddet.jv_total;
          }

          if (response.acctm.length > 0) {
            this.Recorddet.jv_sac_id = response.acctm[0].acc_sac_id;
            this.Recorddet.jv_sac_code = response.acctm[0].acc_sac_code;

            if (response.acctm[0].acc_cgst_rate > 0 || response.acctm[0].acc_sgst_rate > 0 || response.acctm[0].acc_igst_rate > 0) {
              this.Recorddet.jv_is_gst_item = true;
            }

            if (this.Record.jvh_gst) {
              if (this.Record.jvh_gst_type == "INTRA-STATE") {
                this.Recorddet.jv_cgst_rate = response.acctm[0].acc_cgst_rate;
                this.Recorddet.jv_sgst_rate = response.acctm[0].acc_sgst_rate;
              }
              if (this.Record.jvh_gst_type == "INTER-STATE") {
                this.Recorddet.jv_igst_rate = response.acctm[0].acc_igst_rate;
              }
              /*
              if (this.Recorddet.jv_cgst_rate > 0 || this.Recorddet.jv_sgst_rate > 0 || this.Recorddet.jv_igst_rate > 0) {
                this.Recorddet.jv_is_taxable = true;
              }
              */
            }
          }
          else {
            this.ErrorMessage = 'Invalid Code';
          }
          this.InitLov('SAC')
          this.SACRECORD.id = this.Recorddet.jv_sac_id;
          this.SACRECORD.code = this.Recorddet.jv_sac_code;
          this.FindRowTotal();
        }
        if (controlname == 'jvh_cc_code') {
          if (response.costcenterm.length == 0) {
            this.Record.jvh_cc_code = '';
            this.Record.jvh_cc_id = '';
            this.Record.jvh_cc_name = 'Invalid CostCenter';
            this.cc_lock_status = '';
          }
          else {
            this.Record.jvh_cc_id = response.costcenterm[0].cc_pkid;
            this.Record.jvh_cc_code = response.costcenterm[0].cc_code;
            this.Record.jvh_cc_name = response.costcenterm[0].cc_name;
            this.cc_lock_status = response.cc_lock_status;
          }
        }

      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }
  Onchange() {
    this.remarks = !this.remarks;
  }

  GetBrAddress(straddress: string) {
    let AddressSplit = {
      addressbrno: '',
      address: ''
    };
    if (straddress.trim() != "") {
      var temparr = straddress.split(' ');
      AddressSplit.addressbrno = temparr[0];
      AddressSplit.address = straddress.substr(AddressSplit.addressbrno.length).trim();
    }
    return AddressSplit;
  }

  folder_id: string;
  PrintInvoice(reportformat: string, _type: string = 'PDF', mailsent: any) {

    if (this.type == "DI" || this.type == "CI")
      return;

    if (_type == "MAIL") {

      this.mSubject = "SALES INVOICE  " + this.Record.jvh_docno;
      this.mSubject += " - M/S " + this.Record.jvh_acc_name;
      this.mSubject += " - DT " + this.jvh_date.GetDisplayDate();
      if (this.Record.jvh_cc_code != "") {
        this.mSubject += " - " + this.Record.jvh_cc_category + "#" + this.Record.jvh_cc_code;
      }

      this.mMsg = "Dear Valued Customer,";
      this.mMsg += " \n\n";
      this.mMsg += "  Pls find the attached sales invoice for your kind reference";
      this.mMsg += " \n\n";
    }


    this.loading = true;
    this.folder_id = this.gs.getGuid();

    let SearchData = {
      type: '',
      araptype: '',
      pkid: '',
      report_folder: '',
      folderid: '',
      company_code: '',
      branch_code: '',
      report_caption: '',
      report_format: '',
      menuadmin: '',
      user_code: '',
      blank_format: ''
    }
    // to take blank format set blank_format as Y
    SearchData.blank_format = 'N';

    SearchData.pkid = this.pkid;
    SearchData.report_format = reportformat;
    SearchData.report_folder = this.gs.globalVariables.report_folder;
    SearchData.company_code = this.gs.globalVariables.comp_code;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.folderid = this.folder_id;
    SearchData.report_caption = this.title;
    SearchData.menuadmin = this.bAdmin == true ? "Y" : "N";
    SearchData.user_code = this.gs.globalVariables.user_code;
    this.ErrorMessage = '';
    this.mainService.GenerateInvoice(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == 'MAIL') {
          this.AttachList = new Array<any>();
          this.AttachList.push({ filename: response.filename, filetype: response.filetype, filedisplayname: response.filedisplayname });
          this.open(mailsent);
        } else
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  PrintVoucher(Id: string, _type: string) {
    this.folder_id = this.gs.getGuid();
    this.loading = true;
    let SearchData = {
      type: _type,
      pkid: Id,
      report_folder: '',
      folderid: '',
      branch_code: '',
      report_caption: ''
    };
    SearchData.type = _type;
    SearchData.pkid = this.pkid;
    SearchData.report_folder = this.gs.globalVariables.report_folder;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.folderid = this.folder_id;
    SearchData.report_caption = this.title;

    this.ErrorMessage = '';
    this.InfoMessage = '';
    this.mainService.PrintVoucher(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  Downloadfile(filename: string, filetype: string, filedisplayname: string) {
    this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
  }


  ChangeAccList() {
    let str: string = '';
    this.ACCRECORD.where = "1=2";
    if (this.Record.jvh_cc_category == "SI SEA EXPORT" || this.Record.jvh_cc_category == "MBL SEA EXPORT") {
      this.ACCRECORD.where = "acc_main_code in ('1104','1105','1106','1107')";
      if (this.Record.jvh_cc_category == "SI SEA EXPORT") {
        this.ACCRECORD.where = " (acc_main_code in ('1101','1103','1104','1105','1106') or acc_code in('1102003','1102004','1107003','1107004','1107005') ) ";
      }
      if (this.type == "DN" || this.type == "CN" || this.type == "DI" || this.type == "CI")
        this.ACCRECORD.where = "acc_main_code in ('1101','1102','1103','1104', '1105','1106','1107')";
    }
    if (this.Record.jvh_cc_category == "SI AIR EXPORT" || this.Record.jvh_cc_category == "MAWB AIR EXPORT") {
      this.ACCRECORD.where = "acc_main_code in ('1204','1205')";
      if (this.Record.jvh_cc_category == "SI AIR EXPORT") {
        this.ACCRECORD.where = " (acc_main_code in ('1201','1203','1204', '1205') or acc_code in('1202003','1202004')) ";
      }
      if (this.type == "DN" || this.type == "CN" || this.type == "DI" || this.type == "CI")
        this.ACCRECORD.where = "acc_main_code in ('1201','1202','1203','1204', '1205')";
    }
    if (this.Record.jvh_cc_category == "SI SEA IMPORT" || this.Record.jvh_cc_category == "MBL SEA IMPORT") {
      this.ACCRECORD.where = "acc_main_code in ('1304','1305', '1306','1307')";
      if (this.Record.jvh_cc_category == "SI SEA IMPORT") {
        this.ACCRECORD.where = " (acc_main_code in ('1301','1303','1304', '1305','1306') or acc_code in('1302003','1302004','1307003','1307004','1307005')) ";
      }
      if (this.type == "DN" || this.type == "CN" || this.type == "DI" || this.type == "CI")
        this.ACCRECORD.where = "acc_main_code in ('1301','1302','1303','1304', '1305','1306','1307')";
    }
    if (this.Record.jvh_cc_category == "SI AIR IMPORT" || this.Record.jvh_cc_category == "MAWB AIR IMPORT") {
      this.ACCRECORD.where = "acc_main_code in ('1404','1405')";
      if (this.Record.jvh_cc_category == "SI AIR IMPORT") {
        this.ACCRECORD.where = " (acc_main_code in ('1401','1403','1404', '1405') or acc_code in('1402003','1402004') )";
      }
      if (this.type == "DN" || this.type == "CN" || this.type == "DI" || this.type == "CI")
        this.ACCRECORD.where = "acc_main_code in ('1401','1402','1403','1404', '1405')";
    }
    if (this.Record.jvh_cc_category == "GENERAL JOB") {
      str = "'1105','1106','1107','1101','1102','1103','1104', '1105','1106','1107',";
      str += "'1205','1201','1202','1203','1204', '1205','1305', '1306','1307','1301','1302','1303','1304', '1305','1306','1307',";
      str += "'1405','1401','1402','1403','1404', '1405'";
      this.ACCRECORD.where = " (acc_main_code in (" + str + ") or acc_code = '1611' ) ";


      if (this.gs.globalVariables.comp_code != "CPL") {
        str = " acc_group_id in ( select acgrp_pkid  from acgroupm where rec_company_code = '" + this.gs.globalVariables.comp_code + "' and (acgrp_name  ='DIRECT INCOME' or acc_code ='1611'))";
        this.ACCRECORD.where = str;
      }
    }
    if (this.Record.jvh_cc_category == "NA") {
      if (this.type == "PN-RC")
        this.ACCRECORD.where = " acc_rcm = 'Y' ";
      else
        this.ACCRECORD.where = " (acc_type_id  in(select actype_pkid from actypem where rec_company_code ='" + this.gs.globalVariables.comp_code + "' and actype_name in('DIRECT INCOME', 'DIRECT EXPENSE','INDIRECT INCOME','INDIRECT EXPENSE','ASSET')) or acc_code in ('195','194IA','TDSPAY','194H','194C','194','194A','194J','194I','192B'))";
    }

  }

  ShowHistory(history: any) {
    this.ErrorMessage = '';
    this.open(history);
  }
  ShowDocuments(doc: any) {
    this.CanShowDoc = true;
    this.ErrorMessage = '';
    this.open(doc);
  }
  ShowApproval(approval: any, _sid: string) {
    this.CanShowDoc = false;
    this.ErrorMessage = '';
    this.pkid = _sid;
    this.open(approval);
  }
  ModifiedRecords(params: any) {
    this.CanShowDoc = true;
    var REC = this.RecordList.find(rec => rec.jvh_pkid == params.sid);
    if (REC != null) {
      if (params.stype == "PN") {
        if (params.mstatus.length > 0) {//if master updated then mstatus length greater than zero
          REC.rec_aprvd_status = params.mstatus;
          REC.rec_aprvd_remark = params.mremarks;
          REC.rec_aprvd_by = this.gs.globalVariables.user_code;
        }
      }
    }
    this.modal.close();
  }
  closeAprovalModal() {
    this.modal.close();
    this.CanShowDoc = true;
  }

  OpenAddressUpdate(_rec: Ledgerh) {
    if (!this.bAdmin)
      return;
    this.modal = this.modalService.open(AddressUpdateComponent);
    this.modal.componentInstance.pkid = _rec.jvh_pkid;
    this.modal.componentInstance.addslno = _rec.jvh_company_add_slno;
    this.submodal = this.modal.componentInstance.ModifiedAddress.subscribe((receivedEntry) => {
      this.ModifiedAddress(receivedEntry);
    });
  }

  ModifiedAddress(params: any) {
    if (params.saction == "SAVE") {
      var REC = this.RecordList.find(rec => rec.jvh_pkid == params.spkid);
      if (REC != null) {
        REC.jvh_company_add_slno = params.saddres_slno;
      }
    }
    this.modal.close();
  }

  DeleteRecord(event: any) {
    if (!event.selected)
      return;

    this.loading = true;
    let SearchData = {
      pkid: event.id,
      docno: event.name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      user_code: this.gs.globalVariables.user_code,
      year_code: this.gs.globalVariables.year_code,
      type: this.type,
      menu_name: this.title
    };
    this.ErrorMessage = '';
    this.InfoMessage = '';
    this.mainService.DeleteRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.RecordList.splice(this.RecordList.findIndex(rec => rec.jvh_pkid == event.id), 1);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  getNarration() {
    if (this.type != 'PN-JV' && this.type != 'PN-RC')
      return;
    let str: string = '';
    let catg: string = '';
    let i: number = 0;
    let IsCntrWise: boolean = false;
    // this.CostCode = "";
    // this.CostNarration = "";

    if (this.Record.jvh_acc_name.length > 0)
      str = "BEING AMT DUE TO TO M/s " + this.Record.jvh_acc_name;
    if (this.Record.jvh_reference.length > 0)
      str += " TWDS Bill# " + this.Record.jvh_reference + " dated " + this.Record.jvh_reference_date;

    //CostCenterList
    str += this.Record.jvh_cc_name;
    this.Record.CostCenterList.forEach(rec => {
      if (i == 0) {
        str += rec.ct_category;
        if (rec.ct_category == 'CNTR SEA EXPORT')
          IsCntrWise = true;
      }
      i++;
      if (catg != '')
        catg += ',';
      catg += rec.ct_cost_code;
    });
    str += catg;;
    if (str.length > 0)
      str = str.replace('CNTR SEA EXPORT', 'CNTR# ');

    if (str.length > 255)
      str = str.substring(0, 255);

    if (str.length > 0)
      this.Record.jvh_narration = str;

    // if (IsCntrWise) {
    //   this.CostCode = catg;
    //   this.CostNarration = str;
    //   this.SearchRecord('cntrsinos');
    // }
  }

  IsDupliation(_searchString: string) {

    let SearchData = {
      pkid: '',
      company_code: '',
      branch_code: '',
      type: '',
      year_code: '',
      searchstring: ''
    };

    SearchData.pkid = this.Record.jvh_pkid;
    SearchData.type = this.Record.jvh_type;
    SearchData.company_code = this.gs.globalVariables.comp_code;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.year_code = this.gs.globalVariables.year_code;
    SearchData.searchstring = _searchString;

    this.loading = true;
    this.ErrorMessage = '';
    this.mainService.IsRefnoDuplication(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (response.retvalue) {
          this.ErrorMessage = response.retstring;
          alert(this.ErrorMessage);
        }

      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
        });
  }

  PasteData(content: any) {
    this.bShowPasteData = true;
    this.open(content);
  }

  PasteDataClosed(cbdata: string) {
    this.bShowPasteData = false;
    //var strdata = cbdata.split('\n');
    // this.ChangeInvoiceList(true, 'NEW');
    this.modal.close();
  }

  UpdateInvoice() {
    if (!this.lock_record)
      return;
    this.loading = true;
    this.ErrorMessage = '';
    this.InfoMessage = '';
    this.Record._globalvariables = this.gs.globalVariables;
    this.mainService.UpdateInvoice(this.Record)
      .subscribe(response => {
        this.loading = false;
        this.InfoMessage = "Updated Successfully";
        alert(this.InfoMessage);
      },
        error => {
          this.ErrorMessage = this.gs.getError(error);
          this.loading = false;
          alert(this.ErrorMessage);
        });

  }

  GenerateAll(_type: string) {
    this.ErrorMessage = '';

    let msg: string = "";
    msg = "Generate ALL Invoice of " + this.gs.globalVariables.branch_name;
    msg += " From ";
    if (this.gs.isBlank(this.fromdate))
      msg += this.gs.ConvertDate2DisplayFormat(this.gs.globalVariables.year_start_date);
    else
      msg += this.gs.ConvertDate2DisplayFormat(this.fromdate);
    msg += " To ";
    if (this.gs.isBlank(this.todate))
      msg += this.gs.ConvertDate2DisplayFormat(this.gs.globalVariables.year_end_date);
    else
      msg += this.gs.ConvertDate2DisplayFormat(this.todate);
    if (!confirm(msg)) {
      return;
    }

    let SearchData = {
      type: '',
      araptype: '',
      pkid: '',
      report_folder: '',
      folderid: '',
      company_code: '',
      branch_code: '',
      report_caption: '',
      report_format: '',
      menuadmin: '',
      from_date: this.fromdate,
      to_date: this.todate,
      year_code: '',
      print_in_temp: false,
      user_code: '',
      searchstring: this.searchstring
    }

    SearchData.type = this.type;
    SearchData.pkid = '';
    SearchData.report_format = _type;
    SearchData.report_folder = this.gs.globalVariables.report_folder;
    SearchData.company_code = this.gs.globalVariables.comp_code;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.folderid = '';
    SearchData.report_caption = this.title;
    SearchData.menuadmin = this.bAdmin == true ? "Y" : "N";
    SearchData.from_date = this.fromdate;
    SearchData.to_date = this.todate;
    SearchData.year_code = this.gs.globalVariables.year_code;
    SearchData.print_in_temp = false;
    SearchData.user_code = this.gs.globalVariables.user_code;
    SearchData.searchstring = this.searchstring;

    this.loading = true;
    this.mainService.GenerateAllInvoice(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ErrorMessage = "Generate Complete (Reports/INVOICE/" + this.gs.globalVariables.branch_code + "/" + this.gs.globalVariables.year_code + ")";
        alert(this.ErrorMessage);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  ImportData(content: any) {
    this.open(content);
  }

  // bulk import Inward Credit Note(GE)
  CloseCiGeImport(params: any) {
    this.modal.close();
    this.List("NEW");
  }

  IsDatesInSameMonth(_date: string, _content: any) {

    let SearchData = {
      table: 'DATES-IN-SAME-MONTH',
      rowtype: this.type,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      jvh_date: this.Record.jvh_date,
      jvh_org_invdt: _date
    };

    this.loading = true;
    this.ErrorMessage = '';
    this.gs.SearchRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (!response.retvalue) {
          this.ErrorMessage = response.retstring;
          // alert(this.ErrorMessage);
          this.modal = this.modalService.open(_content, { size: "sm", backdrop: 'static', keyboard: false, windowClass: 'modal-custom' })
        } else {
          if (!this.gs.isBlank(this.modal))
            this.modal.close();
        }

      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  callbackeventupload(params: any) {
    if (params.action == "UPLOAD") {//if master updated then mstatus length greater than zero
      // REC.rec_aprvd_status = params.mstatus;
      // REC.rec_aprvd_remark = params.mremarks;
      // REC.rec_aprvd_by = this.gs.globalVariables.user_code;

      this.uploadedFilesName = params.filedisplayname.replace(/\*/gi, ",");
      this.uploadedFilesPath = params.filename;
      // alert('UPLOAD');
    }

  }

  ShowInvDescModal(_rec: Ledgert) {
    this._addinvdesc.showModal(_rec.jv_pkid, "INVOICE-DESC", "ALL-EDIT", _rec.jv_parent_id);
  }

}


