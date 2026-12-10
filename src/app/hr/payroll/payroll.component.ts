import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Salarym } from '../models/salarym';
import { SalDet } from '../models/salarym';
import { PayRollService } from '../services/payroll.service';
import { Deductm, Deductd } from '../models/deductm';

@Component({
  selector: 'app-payroll',
  templateUrl: './payroll.component.html',
  providers: [PayRollService]
})
export class PayRollComponent {
  /*
  Ajith 24/05/2019 print rights set for payslip
  
  */
  // Local Variables 
  title = 'SALARY MASTER';

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  /// selectedRowIndex = 0;

  bPayrollSave: boolean = false;
  lock_record: boolean = false;
  bPrint: boolean = false;
  bAdmin: boolean = false;
  bEmail: boolean = false;
  bDocs: boolean = false;
  chkallselected: boolean = false;
  selectdeselect: boolean = false;
  /// allbranch: boolean = false;
  bRemove: boolean = false;
  bChanged: boolean;
  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';

  bapprovalstatus = "";
  /// searchstring = '';
  salh_jvno = 0;
  salh_jvno_ho = 0;

  pf_jvno = 0;
  pf_jvno_ho = 0;
  lwf_jvno = 0;

  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  modal: any;
  sub: any;
  urlid: string;

  /// salyear = 0;
  /// salmonth = 0;
  payment_date: string = '';
  payment_date_pkid: string = '';
  payment_date_remark: string = '';
  payment_date_all: boolean = false;

  /// empstatus = "BOTH";
  /// ErrorMessage = "";
  /// InfoMessage = "";
  csvamt: string;
  docpkid: string;
  FileList: any[] = [];
  SalDetails: any[] = [];
  /// mode = '';
  /// pkid = '';
  // Array For Displaying List
  /// RecordList: Salarym[] = [];
  RecordList2: Salarym[] = [];
  // Single Record for add/edit/view details
  Record: Salarym = new Salarym;
  /// Recorddet: SalDet = new SalDet;
  RecordList3: Deductd[] = [];

  constructor(
    /// Changed MainService to ms and private to public
    private modalService: NgbModal,
    public ms: PayRollService,
    private route: ActivatedRoute,
    public gs: GlobalService
  ) {
    /// this.page_count = 0;
    /// this.page_rows = 100;
    /// this.page_current = 0;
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
    /// for both case add/edit -> list page is shown (as per instruction)
    if (this.ms.state.mode == "ADD")
      this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
      this.ActionHandler('LIST', '');
  }

  InitComponent() {
    this.bapprovalstatus = "";
    /// this.empstatus = 'BOTH';
    this.bRemove = true;
    this.bAdmin = false;
    this.bEmail = false;
    this.bPrint = false;
    this.bDocs = false;
    this.bPayrollSave = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_admin)
        this.bAdmin = true;
      if (this.menu_record.rights_email)
        this.bEmail = true;
      if (this.menu_record.rights_print)
        this.bPrint = true;
      if (this.menu_record.rights_approval.length > 0) {
        this.bapprovalstatus = this.menu_record.rights_approval.toString();
        if (this.bapprovalstatus.indexOf('{SAVE}') >= 0 || this.gs.globalVariables.user_code == "ADMIN")
          this.bPayrollSave = true;
      }
      if (this.menu_record.rights_docs)
        this.bDocs = true;
    }
    this.InitLov();
    /// if (this.gs.defaultValues.today.trim() != "") {
    ///   var tempdt = this.gs.defaultValues.today.split('-');
    ///   this.ms.state.salyear = +tempdt[0];
    ///   this.ms.state.salmonth = +tempdt[1];
    /// }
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


  //function for handling LIST/NEW/EDIT Buttons
  /// ActionHandler(action: string, id: string, empid: string) { removed unused empid
  ActionHandler(action: string, id: string) {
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
      this.GetRecord(id);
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
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    if (this.ms.state.salyear <= 0) {
      this.ms.state.ErrorMessage += " | Invalid Year";
    } else if (this.ms.state.salyear < 100) {
      this.ms.state.ErrorMessage += " | YEAR FORMAT : - YYYY ";
    }
    if (this.ms.state.salmonth > 12) { //this.salmonth <= 0 ||
      this.ms.state.ErrorMessage += " | Invalid Month";
    }
    if (this.ms.state.ErrorMessage.length > 0) {
      alert(this.ms.state.ErrorMessage);
      return;
    }

    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      salmonth: this.ms.state.salmonth,
      salyear: this.ms.state.salyear,
      empstatus: this.ms.state.empstatus,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount
    };

    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.List(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.RecordList = response.list;
        this.ms.state.page_count = response.page_count;
        this.ms.state.page_current = response.page_current;
        this.ms.state.page_rowcount = response.page_rowcount;
        this.ms.state.Recorddet = response.record;
        this.salh_jvno = response.saljvno;
        this.salh_jvno_ho = response.saljvno_ho;
        this.pf_jvno = response.pfjvno;
        this.pf_jvno_ho = response.pfjvno_ho;
        this.lwf_jvno = response.lwfjvno;
        this.chkallselected = false;
        this.selectdeselect = false;
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }


  // Load a single Record for VIEW/EDIT
  GetRecord(Id: string) {
    this.loading = true;
    let SearchData = {
      pkid: Id,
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
    if (!this.allvalid())
      return;
    this.loading = true;
    this.FindNetAmt();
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
    //  this.ms.state.ErrorMessage = sError;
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
      REC.sal_pay_date = this.Record.sal_pay_date;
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
    this.ActionHandler('LIST', '');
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

    for (let rec of this.Record.DetList) {
      TotEarning += rec.e_amt1;
      TotEarning += rec.e_amt2;
    }

    for (let rec of this.Record.DetList) {
      TotDeductn += rec.d_amt1;
      TotDeductn += rec.d_amt2;
    }

    TotEarning = this.gs.roundNumber(TotEarning, 0);
    TotDeductn = this.gs.roundNumber(TotDeductn, 0);

    this.Record.sal_gross_earn = TotEarning;
    this.Record.sal_gross_deduct = TotDeductn;
    this.Record.sal_net = (TotEarning - TotDeductn);
  }

  // Query List Data
  Generate(_type: string, generatemodal: any) {
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.bRemove = true;
    let EmpIds = "";

    if (this.ms.state.salyear <= 0) {
      this.ms.state.ErrorMessage += " | Invalid Year";
    } else if (this.ms.state.salyear < 100) {
      this.ms.state.ErrorMessage += " | YEAR FORMAT : - YYYY ";
    }
    if (this.ms.state.salmonth <= 0 || this.ms.state.salmonth > 12) {
      this.ms.state.ErrorMessage += " | Invalid Month";
    }

    if (_type == 'SAVE') {
      if (this.RecordList2.length <= 0) {
        alert("No Records Found");
        return;
      }
      for (let rec of this.RecordList2) {
        if (EmpIds != "")
          EmpIds += ",";
        EmpIds += rec.sal_emp_id;
      }
    }

    let SalPkids: string = "";//Main List
    let ListMonth: number = 0;
    for (let rec of this.ms.state.RecordList) {
      this.bRemove = false; //Payroll exist so cannot delete
      ListMonth = rec.sal_month;
      if (rec.sal_selected) {
        if (SalPkids != "")
          SalPkids += ",";
        SalPkids += rec.sal_pkid;
      }
    }

    if (ListMonth != 0 && ListMonth != this.ms.state.salmonth) {
      this.ms.state.ErrorMessage += " | Invalid List, Please Search And Continue.....";
      alert(this.ms.state.ErrorMessage);
      return;
    }
    if (this.ms.state.ErrorMessage.length > 0)
      return;

    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      salmonth: this.ms.state.salmonth,
      salyear: this.ms.state.salyear,
      year_start_date: this.gs.globalVariables.year_start_date,
      year_end_date: this.gs.globalVariables.year_end_date,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      user_code: this.gs.globalVariables.user_code,
      salpkids: SalPkids,
      empids: EmpIds,
      origion: 'PAYROLL-LIST-PAGE'
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.Generate(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == "LIST") {
          this.RecordList2 = response.list;//Modal List
          this.open(generatemodal);
        } else {
          this.modal.close();
          this.List('NEW');
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  open(content: any) {
    this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
  }

  //ShowEmpList(salgenerate: any) {
  //  this.ms.state.ErrorMessage = '';
  //  this.ms.state.InfoMessage = '';
  //  this.open(salgenerate);
  //}
  Save2() {
  }
  Close2() {
    this.modal.close();
  }

  RemoveList(event: any) {
    if (event.selected) {
      this.RemoveRecord(event.id);
    }
  }

  RemoveRecord(Id: string, _type: string = "") {
    this.loading = true;
    let SearchData = {
      rowtype: this.type,
      type: _type,
      pkid: Id,
      comp_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      user_code: this.gs.globalVariables.user_code,
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.DeleteRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == "PAYROLL") {
          this.ms.state.RecordList.splice(this.ms.state.RecordList.findIndex(rec => rec.sal_emp_id == Id), 1);
        } else {
          this.RecordList2.splice(this.RecordList2.findIndex(rec => rec.sal_emp_id == Id), 1);
        }
        alert("Removed Successfully");
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  folder_id: string;
  PrintSalarySheet(_type: string = '', _filetype: string = '') {
    this.ms.state.ErrorMessage = ''
    let SalPkids: string = "";
    let empbrgrp: number = 0;
    let ismultigrp: boolean = false;
    for (let rec of this.ms.state.RecordList.filter(rec => rec.sal_selected == true)) {
      if (SalPkids != "")
        SalPkids += ",";
      SalPkids += rec.sal_pkid;
      if (empbrgrp <= 0)
        empbrgrp = rec.sal_emp_branch_group;
      if (empbrgrp != rec.sal_emp_branch_group)
        ismultigrp = true;
    }

    if (_type == "SALSHEET") {
      if (ismultigrp) {
        this.ms.state.ErrorMessage = "Please Select Single Group and Continue.....";
        alert(this.ms.state.ErrorMessage);
        return;
      }
    }

    if (_type == "PAYSLIP") {
      if (SalPkids == "") {
        this.ms.state.ErrorMessage = "Please Select and Continue.....";
        alert(this.ms.state.ErrorMessage);
        return;
      }
    }

    if (_filetype == 'CSV') {
      if (!confirm("Confirm all the staff need to be included before proceed payment.")) {
        return;
      }
    }

    if (empbrgrp <= 0)
      empbrgrp = 1;

    this.loading = true;
    this.folder_id = this.gs.getGuid();
    let SearchData = {
      type: '',
      pkid: '',
      report_folder: '',
      folderid: '',
      company_code: '',
      branch_code: '',
      year_code: '',
      salmonth: 0,
      salyear: 0,
      empstatus: '',
      isadmin: 'N',
      filetype: 'PDF',
      empbrgroup: 1,
      psadmin: 'N',
      ssadmin: 'N',
      csvamt: this.csvamt,
      allbranch: this.ms.state.allbranch
    }

    SearchData.type = _type;
    SearchData.pkid = SalPkids;
    SearchData.salmonth = this.ms.state.salmonth;
    SearchData.salyear = this.ms.state.salyear;
    SearchData.empstatus = this.ms.state.empstatus;
    SearchData.report_folder = this.gs.globalVariables.report_folder;
    SearchData.company_code = this.gs.globalVariables.comp_code;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.year_code = this.gs.globalVariables.year_code;
    SearchData.folderid = this.folder_id;
    SearchData.isadmin = this.bAdmin ? "Y" : "N";
    SearchData.filetype = _filetype;
    SearchData.empbrgroup = empbrgrp;
    SearchData.psadmin = (this.bapprovalstatus.indexOf('PS-ADMIN') >= 0 || this.gs.globalVariables.user_code == "ADMIN") ? 'Y' : 'N';
    SearchData.ssadmin = (this.bapprovalstatus.indexOf('SS-ADMIN') >= 0 || this.gs.globalVariables.user_code == "ADMIN") ? 'Y' : 'N';
    SearchData.csvamt = this.gs.isBlank(this.csvamt) ? '0' : this.csvamt;
    SearchData.allbranch = this.ms.state.allbranch;

    this.ms.state.ErrorMessage = '';
    this.ms.PrintSalarySheet(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.FileList = response.filelist;
        if (this.gs.isBlank(this.FileList)) {
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
          if (response.filename2.length > 0)
            this.Downloadfile(response.filename2, response.filetype2, response.filedisplayname2);
          if (response.filename3.length > 0)
            this.Downloadfile(response.filename3, response.filetype3, response.filedisplayname3);
        } else {
          for (let rec of this.FileList) {
            this.Downloadfile(rec.filename, rec.filetype, rec.filedisplayname);
          }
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

  SelectDeselect() {
    this.selectdeselect = !this.selectdeselect;
    for (let rec of this.ms.state.RecordList) {
      rec.sal_selected = this.selectdeselect;
    }
  }

  Mail(_type: string) {
    let Msg: string = "";
    let SalPkids: string = "";
    for (let rec of this.ms.state.RecordList.filter(rec => rec.sal_selected == true)) {
      if (SalPkids != "")
        SalPkids += ",";
      SalPkids += rec.sal_pkid;
    }

    if (_type == "PAYSLIP-ALL") {
      let str: string = "";
      if (this.ms.state.empstatus == "BOTH")
        str = "Employees";
      else if (this.ms.state.empstatus == "CONFIRMED")
        str = "Confirmed Employees";
      else if (this.ms.state.empstatus == "UNCONFIRM")
        str = "Unconfirmed Employees";
      else if (this.ms.state.empstatus == "APPRENTICE")
        str = "Apprentice";
      else
        str = "Consultant";
      Msg = "Send Payslip to ALL " + str + " of " + this.gs.globalVariables.branch_name;
      if (SalPkids != "")
        Msg = "Send Payslip to Selected  " + str + "  of " + this.gs.globalVariables.branch_name;
      if (!confirm(Msg)) {
        return;
      }
    }


    this.loading = true;

    let eSearchData = {
      user_pkid: this.gs.globalVariables.user_pkid,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      email_type: _type,
      report_folder: this.gs.globalVariables.report_folder,
      salmonth: this.ms.state.salmonth,
      salyear: this.ms.state.salyear,
      empstatus: this.ms.state.empstatus,
      salpkid: SalPkids
    };


    this.ms.state.ErrorMessage = '';
    this.gs.SendEmail(eSearchData)
      .subscribe(response => {
        this.loading = false;

        if (_type == "PAYSLIP-ALL") {
          if (response.retvalue)
            alert('Mail Sending Completed Successfully');
          else
            alert(response.error);
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  PostJV() {
    let Msg: string = "";
    Msg = "Generate PAYROLL JV";
    if (this.salh_jvno > 0)
      Msg = "Re-Generate PAYROLL JV";
    if (!confirm(Msg)) {
      return;
    }

    this.loading = true;

    let SearchData = {
      user_pkid: this.gs.globalVariables.user_pkid,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      year_prefix: this.gs.globalVariables.year_prefix,
      year_start_date: this.gs.globalVariables.year_start_date,
      year_end_date: this.gs.globalVariables.year_end_date,
      sal_year: this.ms.state.salyear,
      sal_month: this.ms.state.salmonth,
      report_folder: this.gs.globalVariables.report_folder
    };


    this.ms.state.ErrorMessage = '';

    this.ms.PostPayRoll(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.salh_jvno = response.jvno;
        this.salh_jvno_ho = response.jvno_ho;
        alert('Payroll JV Generated : ' + response.msg);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });

  }


  PostPFJV() {
    let Msg: string = "";
    Msg = "Generate PF JV";
    if (this.pf_jvno > 0)
      Msg = "Re-Generate PF JV";


    if (this.ms.state.salyear < 2020 && this.ms.state.salmonth < 5) {
      alert('Invalid Payroll Year And Month');
      return;
    }

    if (!confirm(Msg)) {
      return;
    }

    this.loading = true;

    let SearchData = {
      user_pkid: this.gs.globalVariables.user_pkid,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      year_prefix: this.gs.globalVariables.year_prefix,
      year_start_date: this.gs.globalVariables.year_start_date,
      year_end_date: this.gs.globalVariables.year_end_date,
      sal_year: this.ms.state.salyear,
      sal_month: this.ms.state.salmonth,
      report_folder: this.gs.globalVariables.report_folder
    };


    this.ms.state.ErrorMessage = '';

    this.ms.PostPFJV(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.pf_jvno = response.jvno;
        this.pf_jvno_ho = response.jvno_ho;
        alert('PF JV Generated : ' + response.msg);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });

  }

  PostLWFJV() {
    let Msg: string = "";
    Msg = "Generate LWF JV";
    if (this.lwf_jvno > 0)
      Msg = "Re-Generate LWF JV";


    if (this.ms.state.salyear < 2020 && this.ms.state.salmonth < 5) {
      alert('Invalid Payroll Year And Month');
      return;
    }

    if (!confirm(Msg)) {
      return;
    }

    this.loading = true;

    let SearchData = {
      user_pkid: this.gs.globalVariables.user_pkid,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      year_prefix: this.gs.globalVariables.year_prefix,
      year_start_date: this.gs.globalVariables.year_start_date,
      year_end_date: this.gs.globalVariables.year_end_date,
      sal_year: this.ms.state.salyear,
      sal_month: this.ms.state.salmonth,
      report_folder: this.gs.globalVariables.report_folder
    };


    this.ms.state.ErrorMessage = '';

    this.ms.PostLWFJV(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.lwf_jvno = response.jvno;
        alert('LWF JV Generated : ' + response.jvno);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });

  }

  DownloadPaySlip(_rec: Salarym) {

    if (!confirm("Do you want to Download Payslip of " + _rec.sal_emp_name + ", Dated " + _rec.sal_date)) {
      return;
    }

    let eSearchData = {
      user_pkid: this.gs.globalVariables.user_pkid,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      report_folder: this.gs.globalVariables.report_folder,
      salmonth: _rec.sal_month,
      salyear: this.ms.state.salyear,
      empstatus: this.ms.state.empstatus,
      salpkid: _rec.sal_pkid
    };

    this.ms.state.ErrorMessage = '';
    this.ms.PayslipDownload(eSearchData)
      .subscribe(response => {
        this.loading = false;
        this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }


  Removepayroll(_salid: string, _empnam: string, _saldate: string) {
    if (!confirm("Do you want to Delete Payroll of " + _empnam + ", Dated " + _saldate)) {
      return;
    }
    this.RemoveRecord(_salid, "PAYROLL");
  }

  ShowPayDate(_salid: string, paydate: any) {
    this.payment_date_all = false;
    this.payment_date_pkid = _salid;
    var REC = this.ms.state.RecordList.find(rec => rec.sal_pkid == this.payment_date_pkid);
    if (REC != null) {
      this.payment_date_remark = REC.sal_emp_name;
    }
    this.open(paydate);
  }

  UpdatePayDate() {

    this.loading = true;

    let SearchData = {
      user_pkid: this.gs.globalVariables.user_pkid,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      sal_year: this.ms.state.salyear,
      sal_month: this.ms.state.salmonth,
      payment_date: this.payment_date,
      sal_pkid: this.payment_date_pkid,
      payment_date_all: this.payment_date_all
    };


    this.ms.state.ErrorMessage = '';
    this.ms.UpdatePaymentDate(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (response.retval == true) {
          if (this.payment_date_all) {
            for (let rec of this.ms.state.RecordList) {
              rec.sal_pay_date = response.paydate;
            }
          } else {
            var REC = this.ms.state.RecordList.find(rec => rec.sal_pkid == this.payment_date_pkid);
            if (REC != null) {
              REC.sal_pay_date = response.paydate;
            }
          }
          this.modal.close();
        }
        //alert('Save Complete');
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });

  }

  DeductionsList(deductmodal: any) {
    this.ms.state.ErrorMessage = '';
    if (this.ms.state.salyear <= 0) {
      this.ms.state.ErrorMessage += " | Invalid Year";
    } else if (this.ms.state.salyear < 100) {
      this.ms.state.ErrorMessage += " | YEAR FORMAT : - YYYY ";
    }
    if (this.ms.state.salmonth <= 0 || this.ms.state.salmonth > 12) {
      this.ms.state.ErrorMessage += " | Invalid Month";
    }
    if (this.ms.state.ErrorMessage.length > 0) {
      alert(this.ms.state.ErrorMessage);
      return;
    }

    this.loading = true;
    let SearchData = {
      type: 'LIST',
      rowtype: this.type,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      user_code: this.gs.globalVariables.user_code,
      report_folder: this.gs.globalVariables.report_folder,
      salyear: this.ms.state.salyear,
      salmonth: this.ms.state.salmonth,
      searchstring: '',
      empid: this.Record.sal_emp_id
    };
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.DeductionList(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.RecordList3 = response.list;//Modal List
        this.open(deductmodal);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  UpdateDeduction() {

    if (this.RecordList3.length <= 0) {
      alert("No Records Found");
      return;
    }
    let Rec: Deductm = new Deductm;
    Rec.ded_sal_pkid = this.ms.state.pkid;
    Rec.ded_emp_id = this.Record.sal_emp_id;
    Rec.dedList = this.RecordList3;
    Rec._globalvariables = this.gs.globalVariables;
    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.UpdateDeduction(Rec)
      .subscribe(response => {
        this.loading = false;
        this.Close2();
        this.GetRecord(this.ms.state.pkid);
        // alert('Save Complete');
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  ShowDocuments(doc: any) {
    this.docpkid = this.Record.sal_emp_id.toString() + this.Record.sal_year.toString().substring(2) + this.Record.sal_month.toString();
    this.ms.state.ErrorMessage = '';
    this.open(doc);
  }
}
