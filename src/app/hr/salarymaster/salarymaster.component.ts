import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Salarym } from '../models/salarym';
import { SalDet } from '../models/salarym';
import { SalaryMasterService } from '../services/salarymaster.service';



@Component({
  selector: 'app-salarymaster',
  templateUrl: './salarymaster.component.html',
  providers: [SalaryMasterService]
})
export class SalaryMasterComponent {
  // Local Variables 
  title = 'SALARY MASTER';

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;
  /// selectedRowIndex = 0;

  bChanged: boolean;
  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';
  bPrint: boolean = false;
  /// searchstring = '';

  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  sub: any;
  urlid: string;
  lock_record: boolean = false;
  porttype = 'PORT';
  /// radio_emp: string = 'EMPLOYEE';
  /// csvamt: string;

  /// search_branch_code: string = "";
  /// ErrorMessage = "";
  /// InfoMessage = "";
  bDocs: boolean = false;
  modal: any;
  bImport = false;
  bCompany: boolean = false;
  SalDetails: any[] = [];
  /// mode = '';
  /// pkid = '';
  // Array For Displaying List
  /// RecordList: Salarym[] = [];
  // Single Record for add/edit/view details
  Record: Salarym = new Salarym;
  /// Recorddet: SalDet = new SalDet;

  constructor(
    private modalService: NgbModal,
    public ms: SalaryMasterService,
    private route: ActivatedRoute,
    private gs: GlobalService
  ) {
    // this.page_count = 0;
    // this.page_rows = 30;
    // this.page_current = 0;
    // URL Query Parameter 
    this.sub = this.route.queryParams.subscribe(params => {
      if (params["parameter"] != "") {
        this.InitCompleted = true;
        var options = JSON.parse(params["parameter"]);
        this.menuid = options.menuid;
        this.type = options.type;
        this.InitComponent();
      }
    });
  }

  // Init Will be called After executing Constructor
  ngOnInit() {
    if (!this.InitCompleted) {
      this.InitComponent();
    }
    this.ms.init(this.menuid, this.type);

    if (this.ms.state.mode == "ADD")
      this.ActionHandler('LIST', '', '');
    else if (this.ms.state.mode == "EDIT")
      this.ActionHandler('LIST', '', '');

    if(!this.ms.state.Initialized){
        this.List('NEW');
        this.ms.state.Initialized = true;
    }
  }

  InitComponent() {
    this.bPrint = false;
    this.bDocs = false;
    this.bImport = false;
     this.bCompany = false;
    /// this.search_branch_code = this.gs.globalVariables.branch_code;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_print)
        this.bPrint = true;
      if (this.menu_record.rights_docs)
        this.bDocs = true;
      if (this.menu_record.rights_company)
        this.bCompany = true;
      if (this.menu_record.rights_approval.toString() == "{IMPORT}" || this.gs.globalVariables.user_code == 'ADMIN')
        this.bImport = true;
    }
    this.InitLov();
    /// this.List("NEW");
  }

  // Destroy Will be called when this component is closed
  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  /// for restore selected row in list
  ngAfterViewInit() {
      this.restoreRowPosition();
  }

  restoreRowPosition(){
      setTimeout(() => {
          this.scrollToRowPosition();
      }, 100);
  }

  scrollToRowPosition() {
      const row = document.getElementById('row-' + this.ms.state.selectedRowIndex);
      if (row) {
          row.scrollIntoView({
          behavior: 'auto',
          block: 'center'
          });
      }
  }

  InitLov() {

  }

  LovSelected(_Record: any) {
    if (_Record.controlname == "BRANCH") {
      this.ms.state.search_branch_code = _Record.code;
    }
  }
  //function for handling LIST/NEW/EDIT Buttons
  ActionHandler(action: string, id: string, empid: string) {
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    if (action == 'LIST') {
      this.ms.state.mode = '';
      this.ms.state.pkid = '';
      this.ms.state.currentTab = 'LIST';
      this.restoreRowPosition();
    }
    else if (action === 'ADD') {
      //this.currentTab = 'DETAILS';
      //this.mode = 'ADD';
      //this.ResetControls();
      //this.NewRecord();
    }
    else if (action === 'EDIT') {
      this.ms.state.currentTab = 'DETAILS';
      this.ms.state.mode = 'EDIT';
      this.ResetControls();
      this.ms.state.pkid = id;
      this.GetRecord(empid);
    }
  }

  ResetControls() {
    this.disableSave = true;
    if (!this.menu_record)
      return;

    if (this.menu_record.rights_admin)
      this.disableSave = false;
    if (this.ms.state.mode == "ADD" && this.menu_record.rights_add)
      this.disableSave = false;
    if (this.ms.state.mode == "EDIT" && this.menu_record.rights_edit)
      this.disableSave = false;
    if (this.ms.state.mode == "EDIT")
      return this.disableSave;
  }

  // Query List Data
  List(_type: string) {

    if (_type == 'CSV') {
      if (!confirm("Confirm all the staff need to be included before proceed payment.")) {
        return;
      }
    }

    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      report_folder: this.gs.globalVariables.report_folder,
      empstatus: this.ms.state.radio_emp,
      csvamt: this.gs.isBlank(this.ms.state.csvamt) ? '0' : this.ms.state.csvamt,
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount
    };

    if (_type == "EXCEL")
      SearchData.branch_code = this.ms.state.search_branch_code;
    else
      SearchData.branch_code = this.gs.globalVariables.branch_code;
    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();    
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.List(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == 'EXCEL' || _type == 'CSV')
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
        else {
          this.ms.state.RecordList = response.list;
          this.ms.state.page_count = response.page_count;
          this.ms.state.page_current = response.page_current;
          this.ms.state.page_rowcount = response.page_rowcount;
          this.ms.state.Recorddet = response.record;
        }

      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  Downloadfile(filename: string, filetype: string, filedisplayname: string) {
    this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
  }
  // Load a single Record for VIEW/EDIT
  GetRecord(Id: string) {
    this.loading = true;
    let SearchData = {
      empid: Id,
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.GetRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.mode = response.mode;
        this.LoadData(response.record);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  LoadData(_Record: Salarym) {
    this.Record = _Record;
    this.InitLov();
    this.Record.rec_mode = this.ms.state.mode;

    this.lock_record = true;
    if (this.Record.sal_edit_code.indexOf("{S}") >= 0)
      this.lock_record = false;

  }

  // Save Data
  Save() {
    this.FindNetAmt();
    if (!this.allvalid())
      return;
    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.Record._globalvariables = this.gs.globalVariables;
    this.ms.Save(this.Record)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.InfoMessage = "Save Complete";
        this.ms.state.mode = 'EDIT';
        this.Record.rec_mode = this.ms.state.mode;
        this.RefreshList();
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  allvalid() {
    let sError: string = "";
    let bret: boolean = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    //if (this.Record.job_date.trim().length <= 0) {
    //  bret = false;
    //  sError = " | Job Date Cannot Be Blank";
    //}

    //if (this.Record.sal_code.trim().length <= 0) {
    //  bret = false;
    //  sError += "\n\r | Code Cannot Be Blank";
    //}

    //if (this.Record.sal_desc.trim().length <= 0) {
    //  bret = false;
    //  sError += "\n\r | Description Cannot Be Blank";
    //}

    //if (this.Record.sal_head_order <= 0) {
    //  bret = false;
    //  sError += "\n\r | Invalid  order ";
    //}


    //if (bret === false)
    //  this.ErrorMessage = sError;
    if (bret) {
      this.Record.a01 = this.Record.DetList[0].e_amt1; this.Record.a13 = this.Record.DetList[0].e_amt2;
      this.Record.a02 = this.Record.DetList[1].e_amt1; this.Record.a14 = this.Record.DetList[1].e_amt2;
      this.Record.a03 = this.Record.DetList[2].e_amt1; this.Record.a15 = this.Record.DetList[2].e_amt2;
      this.Record.a04 = this.Record.DetList[3].e_amt1; this.Record.a16 = this.Record.DetList[3].e_amt2;
      this.Record.a05 = this.Record.DetList[4].e_amt1; this.Record.a17 = this.Record.DetList[4].e_amt2;
      this.Record.a06 = this.Record.DetList[5].e_amt1; this.Record.a18 = this.Record.DetList[5].e_amt2;
      this.Record.a07 = this.Record.DetList[6].e_amt1; this.Record.a19 = this.Record.DetList[6].e_amt2;
      this.Record.a08 = this.Record.DetList[7].e_amt1; this.Record.a20 = this.Record.DetList[7].e_amt2;
      this.Record.a09 = this.Record.DetList[8].e_amt1; this.Record.a21 = this.Record.DetList[8].e_amt2;
      this.Record.a10 = this.Record.DetList[9].e_amt1; this.Record.a22 = this.Record.DetList[9].e_amt2;
      this.Record.a11 = this.Record.DetList[10].e_amt1; this.Record.a23 = this.Record.DetList[10].e_amt2;
      this.Record.a12 = this.Record.DetList[11].e_amt1; this.Record.a24 = this.Record.DetList[11].e_amt2;
      this.Record.a25 = 0;
      this.Record.d01 = this.Record.DetList[0].d_amt1; this.Record.d13 = this.Record.DetList[0].d_amt2;
      this.Record.d02 = this.Record.DetList[1].d_amt1; this.Record.d14 = this.Record.DetList[1].d_amt2;
      this.Record.d03 = this.Record.DetList[2].d_amt1; this.Record.d15 = this.Record.DetList[2].d_amt2;
      this.Record.d04 = this.Record.DetList[3].d_amt1; this.Record.d16 = this.Record.DetList[3].d_amt2;
      this.Record.d05 = this.Record.DetList[4].d_amt1; this.Record.d17 = this.Record.DetList[4].d_amt2;
      this.Record.d06 = this.Record.DetList[5].d_amt1; this.Record.d18 = this.Record.DetList[5].d_amt2;
      this.Record.d07 = this.Record.DetList[6].d_amt1; this.Record.d19 = this.Record.DetList[6].d_amt2;
      this.Record.d08 = this.Record.DetList[7].d_amt1; this.Record.d20 = this.Record.DetList[7].d_amt2;
      this.Record.d09 = this.Record.DetList[8].d_amt1; this.Record.d21 = this.Record.DetList[8].d_amt2;
      this.Record.d10 = this.Record.DetList[9].d_amt1; this.Record.d22 = this.Record.DetList[9].d_amt2;
      this.Record.d11 = this.Record.DetList[10].d_amt1; this.Record.d23 = this.Record.DetList[10].d_amt2;
      this.Record.d12 = this.Record.DetList[11].d_amt1; this.Record.d24 = this.Record.DetList[11].d_amt2;
      this.Record.d25 = 0;
    }
    return bret;
  }

  RefreshList() {
    if (this.ms.state.RecordList == null)
      return;
    var REC = this.ms.state.RecordList.find(rec => rec.sal_emp_id == this.Record.sal_emp_id);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
    }
    else {
      REC.sal_emp_code = this.Record.sal_emp_code;
      REC.sal_emp_name = this.Record.sal_emp_name;
      REC.a01 = this.Record.a01;
      REC.a02 = this.Record.a02;
      REC.a03 = this.Record.a03;
      REC.a04 = this.Record.a04;
      REC.a05 = this.Record.a05;
      REC.a06 = this.Record.a06;
      REC.a07 = this.Record.a07;
      REC.a08 = this.Record.a08;
      REC.a09 = this.Record.a09;
      REC.a10 = this.Record.a10;
      REC.a11 = this.Record.a11;
      REC.a12 = this.Record.a12;
      REC.a13 = this.Record.a13;
      REC.a14 = this.Record.a14;
      REC.a15 = this.Record.a15;
      REC.a16 = this.Record.a16;
      REC.a17 = this.Record.a17;
      REC.a18 = this.Record.a18;
      REC.a19 = this.Record.a19;
      REC.a20 = this.Record.a20;
      REC.a21 = this.Record.a21;
      REC.a22 = this.Record.a22;
      REC.a23 = this.Record.a23;
      REC.a24 = this.Record.a24;
      REC.a25 = this.Record.a25;
      REC.d01 = this.Record.d01;
      REC.d02 = this.Record.d02;
      REC.d03 = this.Record.d03;
      REC.d04 = this.Record.d04;
      REC.d05 = this.Record.d05;
      REC.d06 = this.Record.d06;
      REC.d07 = this.Record.d07;
      REC.d08 = this.Record.d08;
      REC.d09 = this.Record.d09;
      REC.d10 = this.Record.d10;
      REC.d11 = this.Record.d11;
      REC.d12 = this.Record.d12;
      REC.d13 = this.Record.d13;
      REC.d14 = this.Record.d14;
      REC.d15 = this.Record.d15;
      REC.d16 = this.Record.d16;
      REC.d17 = this.Record.d17;
      REC.d18 = this.Record.d18;
      REC.d19 = this.Record.d19;
      REC.d20 = this.Record.d20;
      REC.d21 = this.Record.d21;
      REC.d22 = this.Record.d22;
      REC.d23 = this.Record.d23;
      REC.d24 = this.Record.d24;
      REC.d25 = this.Record.d25;
      REC.sal_gross_earn = this.Record.sal_gross_earn;
      REC.sal_gross_deduct = this.Record.sal_gross_deduct;
      REC.sal_net = this.Record.sal_net;
      REC.sal_increment = this.Record.sal_increment;
      REC.sal_incentive = this.Record.sal_incentive;
      REC.sal_tds_incentive = this.Record.sal_tds_incentive;

      REC.sal_sales_incentive = this.Record.sal_sales_incentive;
      REC.sal_tds_sales_incentive = this.Record.sal_tds_sales_incentive;

    }
  }


  OnBlur(field: string) {
    if (field == 'sal_pf_limit') {
      this.Record.sal_pf_limit = this.gs.roundNumber(this.Record.sal_pf_limit, 2);
      this.FindNetAmt();
    }
    if (field == 'sal_is_esi') {
      this.FindNetAmt();
    }
    if (field == 'sal_increment') {
      this.Record.sal_increment = this.gs.roundNumber(this.Record.sal_increment, 2);
    }
    if (field == 'sal_incentive') {
      this.Record.sal_incentive = this.gs.roundNumber(this.Record.sal_incentive, 2);
    }
    if (field == 'sal_tds_incentive') {
      this.Record.sal_tds_incentive = this.gs.roundNumber(this.Record.sal_tds_incentive, 2);
    }

    if (field == 'sal_sales_incentive') {
      this.Record.sal_sales_incentive = this.gs.roundNumber(this.Record.sal_sales_incentive, 2);
    }
    if (field == 'sal_tds_sales_incentive') {
      this.Record.sal_tds_sales_incentive = this.gs.roundNumber(this.Record.sal_tds_sales_incentive, 2);
    }

    //if (field == 'sal_head') {
    //  this.Record.sal_head = this.Record.sal_head.toUpperCase();
    //}
  }

  OnFocusTableCell(field: string, fieldid: string, colindex: number) {
    if (field == "EARN" && colindex == 1) {
      var REC = this.Record.DetList.find(rec => rec.e_code1 == fieldid);
      if (REC != null) {
        this.bChanged = false;
      }
    }
    if (field == "EARN" && colindex == 2) {
      var REC = this.Record.DetList.find(rec => rec.e_code2 == fieldid);
      if (REC != null) {
        this.bChanged = false;
      }
    }
    if (field == "DEDUCT" && colindex == 1) {
      var REC = this.Record.DetList.find(rec => rec.d_code1 == fieldid);
      if (REC != null) {
        this.bChanged = false;
      }
    }
    if (field == "DEDUCT" && colindex == 2) {
      var REC = this.Record.DetList.find(rec => rec.d_code2 == fieldid);
      if (REC != null) {
        this.bChanged = false;
      }
    }
  }

  OnChangeTableCell(field: string, fieldid: string, colindex: number) {
    if (field == "EARN" && colindex == 1) {
      var REC = this.Record.DetList.find(rec => rec.e_code1 == fieldid);
      if (REC != null) {
        this.bChanged = true;
      }
    }
    if (field == "EARN" && colindex == 2) {
      var REC = this.Record.DetList.find(rec => rec.e_code2 == fieldid);
      if (REC != null) {
        this.bChanged = true;
      }
    }
    if (field == "DEDUCT" && colindex == 1) {
      var REC = this.Record.DetList.find(rec => rec.d_code1 == fieldid);
      if (REC != null) {
        this.bChanged = true;
      }
    }
    if (field == "DEDUCT" && colindex == 2) {
      var REC = this.Record.DetList.find(rec => rec.d_code2 == fieldid);
      if (REC != null) {
        this.bChanged = true;
      }
    }
  }

  OnBlurTableCell(field: string, fieldid: string, colindex: number) {
    let TotAmt: number = 0;
    if (this.bChanged == false)
      return;

    if (field == "EARN" && colindex == 1) {
      var REC = this.Record.DetList.find(rec => rec.e_code1 == fieldid);
      if (REC != null) {
        REC.e_amt1 = this.gs.roundNumber(REC.e_amt1, 2);
        this.FindNetAmt();
      }
    }
    if (field == "EARN" && colindex == 2) {
      var REC = this.Record.DetList.find(rec => rec.e_code2 == fieldid);
      if (REC != null) {
        REC.e_amt2 = this.gs.roundNumber(REC.e_amt2, 2);
        this.FindNetAmt();
      }
    }
    if (field == "DEDUCT" && colindex == 1) {
      var REC = this.Record.DetList.find(rec => rec.d_code1 == fieldid);
      if (REC != null) {
        REC.d_amt1 = this.gs.roundNumber(REC.d_amt1, 2);
        this.FindNetAmt();
      }
    }
    if (field == "DEDUCT" && colindex == 2) {
      var REC = this.Record.DetList.find(rec => rec.d_code2 == fieldid);
      if (REC != null) {
        REC.d_amt2 = this.gs.roundNumber(REC.d_amt2, 2);
        this.FindNetAmt();
      }
    }
  }
  Close() {
    this.gs.ClosePage('home');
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

  FindNetAmt() {
    let TotEarning: number = 0;
    let TotDeductn: number = 0;
    let PF_BaseAmt: number = 0;
    let PF_Amt: number = 0;
    let PF_ExcludedAmt: number = 0;//HRA (A04) not included in PF Calculation
    let ESI_Amt: number = 0;
    let ESI_ExcludedAmt: number = 0;//CONVEYANCE (A06) not included in ESI Calculation
    let BasicAmt: number = 0;
    let DaAmt: number = 0;
    // if (this.Record.sal_emp_status == "CONSULTANT" || this.Record.sal_emp_status == "APPRENTICE")
    if (this.Record.sal_emp_pf_exempted) {
      this.Record.sal_esi_emply_per = 0;
      this.Record.sal_pf_per = 0;
    } else {
      this.Record.sal_esi_emply_per = this.gs.defaultValues.esi_emply_percent;
      this.Record.sal_pf_per = this.gs.defaultValues.pf_percent;
    }
    for (let rec of this.Record.DetList) {
      TotEarning += rec.e_amt1;
      TotEarning += rec.e_amt2;

      if (rec.e_code1 == 'A01')
        BasicAmt = rec.e_amt1;
      else if (rec.e_code1 == 'A02')
        DaAmt = rec.e_amt1;

      if (this.gs.defaultValues.pf_col_excluded.toString().indexOf(rec.e_code1) >= 0)
        PF_ExcludedAmt += rec.e_amt1;
      if (this.gs.defaultValues.pf_col_excluded.toString().indexOf(rec.e_code2) >= 0)
        PF_ExcludedAmt += rec.e_amt2;

      if (this.gs.defaultValues.esi_col_excluded.toString().indexOf(rec.e_code1) >= 0)
        ESI_ExcludedAmt += rec.e_amt1;
      if (this.gs.defaultValues.esi_col_excluded.toString().indexOf(rec.e_code2) >= 0)
        ESI_ExcludedAmt += rec.e_amt2;
    }


    PF_BaseAmt = this.Record.sal_pf_limit;//Special pf Entered against employee
    if (PF_BaseAmt <= 0)
      PF_BaseAmt = (TotEarning - PF_ExcludedAmt) > this.gs.defaultValues.pf_limit ? this.gs.defaultValues.pf_limit : (TotEarning - PF_ExcludedAmt);

    PF_Amt = PF_BaseAmt * (this.Record.sal_pf_per / 100);
    PF_Amt = this.gs.roundNumber(PF_Amt, 0);

    ESI_Amt = 0
    if (this.gs.defaultValues.esi_based_on == "GROSS") {
      if ((TotEarning - ESI_ExcludedAmt) <= this.gs.defaultValues.esi_limit || this.Record.sal_is_esi) {
        ESI_Amt = (TotEarning - ESI_ExcludedAmt) * (this.Record.sal_esi_emply_per / 100);
        ESI_Amt = this.gs.roundNumber(ESI_Amt, 2);
        ESI_Amt = Math.ceil(ESI_Amt);
      }
    } else { //BASIC + DA
      if ((BasicAmt + DaAmt) <= this.gs.defaultValues.esi_limit || this.Record.sal_is_esi) {
        ESI_Amt = (BasicAmt + DaAmt) * (this.Record.sal_esi_emply_per / 100);
        ESI_Amt = this.gs.roundNumber(ESI_Amt, 2);
        ESI_Amt = Math.ceil(ESI_Amt);
      }
    }

    for (let rec of this.Record.DetList) {
      if (rec.d_code1 == "D01") //Employee PF Deduction
        rec.d_amt1 = PF_Amt;
      if (rec.d_code1 == "D02")
        rec.d_amt1 = ESI_Amt;

      TotDeductn += rec.d_amt1;
      TotDeductn += rec.d_amt2;
    }

    TotEarning = this.gs.roundNumber(TotEarning, 0);
    TotDeductn = this.gs.roundNumber(TotDeductn, 0);

    this.Record.d01 = PF_Amt;
    this.Record.d02 = ESI_Amt;
    this.Record.sal_gross_earn = TotEarning;
    this.Record.sal_gross_deduct = TotDeductn;
    this.Record.sal_net = (TotEarning - TotDeductn);
  }

  ShowDocuments(doc: any) {
    this.ms.state.ErrorMessage = '';
    this.open(doc);
  }
  open(content: any) {
    this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
  }

  ImportData(content: any) {
    this.open(content);
  }

  CloseSalImport(params: any) {
    this.modal.close();
    this.List("NEW");
  }
}
