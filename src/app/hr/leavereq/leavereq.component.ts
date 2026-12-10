import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { LeaveReq } from '../models/leavereq';
import { LeaveReqService } from '../services/leavereq.service';
import { SearchTable } from '../../shared/models/searchtable';
import { AutoCompleteComponent } from '../../shared/autocomplete/autocomplete.component';

@Component({
  selector: 'app-leavereq',
  templateUrl: './leavereq.component.html',
  providers: [LeaveReqService]
})
export class LeaveReqComponent {
  // Local Variables
  title = 'Leave Request';

  // @ViewChild('EmpLov') private EmpLovCtrl: AutoCompleteComponent;

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;
  approvalstatus: string = '';

  /// selectedRowIndex = 0;

  sDisplayName: string = '';
  sToids: string = '';
  sSubject: string = '';
  sMsg: string = '';
  sHtml: string = '';
  AttachList: any[] = [];
  modal: any;

  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';


  /// searchstring = '';
  /// fromdate: string;
  /// todate: string;

  levcaption1: string = "Full Day";
  levcaption2: string = "Half Day";
  levcaption3: string = "Leave Taken";
  levcaption4: string = "Leave Balance";
  levyear = 0;
  levmonth = 0;
  lev_pl_tkn = 0;
  lev_pl_bal = 0;
  lev_cl_tkn = 0;
  lev_cl_bal = 0;
  lev_sl_tkn = 0;
  lev_sl_bal = 0;

  // page_count = 0;
  // page_current = 0;
  // page_rows = 0;
  // page_rowcount = 0;

  lock_record: boolean = false;
  bChanged: boolean = false;
  sub: any;
  urlid: string;
  bJoinRelieve: boolean = false;
  bPrint: boolean = false;
  bAdmin: boolean = false;
  bCompany: boolean = false;
  bEmail: boolean = false;

  porttype = 'PORT';
  /// mail_date: string;

  /// ErrorMessage = "";
  /// InfoMessage = "";
  // emp_status = "CONFIRMED";

  /// mode = '';
  /// pkid = '';

  // Array For Displaying List
  /// RecordList: LeaveReq[] = [];
  // Single Record for add/edit/view details
  Record: LeaveReq = new LeaveReq;
  EMPRECORD: SearchTable = new SearchTable();

  constructor(
    private modalService: NgbModal,
    public ms: LeaveReqService,
    private route: ActivatedRoute,
    public gs: GlobalService
  ) {
    /// this.page_count = 0;
    /// this.page_rows = 30;
    /// this.page_current = 0;
    // URL Query Parameter
    this.sub = this.route.queryParams.subscribe(params => {
      if (params["parameter"] != "") {
        this.InitCompleted = true;
        var options = JSON.parse(params["parameter"]);
        this.menuid = options.menuid;
        this.type = options.type;
        if (!gs.isBlank(options.id)) {
          this.ms.state.pkid = options.id;
        }
        this.InitComponent();
      }
    });
  }

  // Init Will be called After executing Constructor
  ngOnInit() {
    if (!this.InitCompleted) {
      this.InitComponent();
    }
    //new change start
    this.ms.init(this.menuid, this.type);

    if(!this.ms.state.Initialized){
      this.List('NEW');
      this.ms.state.Initialized = true;
    }

    if (this.ms.state.mode == "ADD")
      this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
      this.ActionHandler('EDIT', this.ms.state.pkid);

    //new change end
  }

  InitComponent() {
    this.bPrint = false;
    this.bAdmin = false;
    this.bCompany = false;
    this.bEmail = false;
    /// this.fromdate = this.gs.globalVariables.year_start_date;
    /// this.todate = this.gs.defaultValues.today;
    /// this.mail_date = this.todate;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      this.bPrint = this.menu_record.rights_print;
      this.bAdmin = this.menu_record.rights_admin;
      this.bCompany = this.menu_record.rights_company;
      if (this.menu_record.rights_approval.length > 0)
        this.approvalstatus = this.menu_record.rights_approval.toString().trim();
      if (this.menu_record.rights_email)
        this.bEmail = true;
    }

    if (this.gs.isBlank(this.approvalstatus) && this.gs.globalVariables.user_code == 'ADMIN')
      this.approvalstatus = 'APPROVED,SANCTIONED,REJECTED';
    else if (this.gs.isBlank(this.approvalstatus) && this.type == 'EMAIL-APPROVAL')
      this.approvalstatus = 'APPROVED,REJECTED';
    this.InitLov();
    this.LoadCombo();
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

  LoadCombo() {

    //this.loading = true;
    //let SearchData = {
    //  type: 'type',
    //  comp_code: this.gs.globalVariables.comp_code,
    //  branch_code: this.gs.globalVariables.branch_code
    //};

    //this.ms.state.ErrorMessage = '';
    //this.ms.state.InfoMessage = '';
    //this.ms.LoadDefault(SearchData)
    //  .subscribe(response => {
    //    this.loading = false;
    //    this.StatusList = response.statuslist;

    //    this.List("NEW");
    //  },
    //  error => {
    //    this.loading = false;
    //    this.ms.state.ErrorMessage = this.gs.getError(error);
    //  });

    /// edit: sourav v 03/12/2026
    /// reason: remarked since email-approval menu not used and to load add/edit/list screen saved in service
    /// if (this.type == 'EMAIL-APPROVAL') {
    ///   this.ActionHandler('EDIT', this.pkid)
    /// } else {
    ///   this.List("NEW");
    /// }
  }


  InitLov() {
    this.EMPRECORD = new SearchTable();
    this.EMPRECORD.controlname = "EMPLOYEE";
    this.EMPRECORD.displaycolumn = "CODE";
    this.EMPRECORD.type = "EMPLOYEE";
    this.EMPRECORD.where = " a.rec_branch_code ='" + this.gs.globalVariables.branch_code + "'";
    this.EMPRECORD.id = this.gs.globalVariables.emp_id;
    this.EMPRECORD.code = this.gs.globalVariables.emp_code;
    this.EMPRECORD.name = this.gs.globalVariables.emp_name;
  }
  LovSelected(_Record: SearchTable) {
    if (_Record.controlname == "EMPLOYEE") {
      this.Record.lr_emp_id = _Record.id;
      this.Record.lr_emp_code = _Record.code;
      this.Record.lr_emp_name = _Record.name;
      this.Record.rec_category = _Record.col1;
      this.GetLeaveStatus("LOV");
    }
    if (_Record.controlname == "REQUEST-TO") {
      this.Record.lr_request_to_id = _Record.id;
      this.Record.lr_request_to_code = _Record.code;
      this.Record.lr_request_to_name = _Record.name;
    }


  }

  //function for handling LIST/NEW/EDIT Buttons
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
      this.ms.state.currentTab = 'DETAILS';
      this.ms.state.mode = 'ADD';
      this.ResetControls();
      this.NewRecord();
      this.GetLeaveStatus("LOV");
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

    if (_type == "MAIL") {
      if (this.gs.isBlank(this.ms.state.mail_date)) {
        alert('Mailing Date Cannot be Blank');
        return;
      }
      if (!confirm("Do you want to Sent Leave List")) {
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
      user_code: this.gs.globalVariables.user_code,
      emp_code: this.gs.globalVariables.emp_code,
      emp_id: this.gs.globalVariables.emp_id,
      fromdate: this.ms.state.fromdate,
      todate: this.ms.state.todate,
      is_admin: this.bAdmin,
      is_company: this.bCompany,
      report_folder: this.gs.globalVariables.report_folder,
      lev_mail_date: this.ms.state.mail_date,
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
        if (_type == 'EXCEL')
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
        else if (_type == 'MAIL') {
          if (response.msg)
            alert(response.msg);
        }
        else {
          this.ms.state.RecordList = response.list;
          this.ms.state.page_count = response.page_count;
          this.ms.state.page_current = response.page_current;
          this.ms.state.page_rowcount = response.page_rowcount;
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
  NewRecord() {
    this.ms.state.pkid = this.gs.getGuid();
    this.Record = new LeaveReq();
    this.Record.lr_pkid = this.ms.state.pkid;
    this.Record.lr_emp_id = this.gs.globalVariables.emp_id;
    this.Record.lr_emp_code = this.gs.globalVariables.emp_code;
    this.Record.lr_emp_name = this.gs.globalVariables.emp_name;
    this.Record.lr_apply_date = this.gs.defaultValues.today;
    this.Record.lr_from_date = '';
    this.Record.lr_to_date = '';
    this.Record.lr_join_date = '';
    this.Record.lr_pl_days = 0;
    this.Record.lr_pl_half_days = 0;
    this.Record.lr_cl_days = 0;
    this.Record.lr_cl_half_days = 0;
    this.Record.lr_sl_days = 0;
    this.Record.lr_sl_half_days = 0;
    this.Record.lr_spl_days = 0;
    this.Record.lr_spl_half_days = 0;
    this.Record.lr_lop_days = 0;
    this.Record.lr_lop_half_days = 0;
    this.Record.lr_is_travelling = false;
    this.Record.lr_travelling_days = 0;
    this.Record.lr_travelling_half_days = 0;
    this.Record.lr_request_to_id = "";
    this.Record.lr_request_to_code = "";
    this.Record.lr_request_to_name = "";
    this.Record.rec_category = this.gs.globalVariables.emp_status;
    this.lock_record = false;
    this.Record.lr_type = 'LEAVE';
    this.Record.lr_cancelled = false;
    this.InitLov();
    this.Record.rec_mode = this.ms.state.mode;
    this.lev_pl_tkn = 0;
    this.lev_pl_bal = 0;
    this.lev_cl_tkn = 0;
    this.lev_cl_bal = 0;
    this.lev_sl_tkn = 0;
    this.lev_sl_bal = 0;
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
        this.LoadData(response.record);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  LoadData(_Record: LeaveReq) {
    this.Record = _Record;
    this.Record.rec_mode = this.ms.state.mode;
    this.InitLov();
    this.EMPRECORD.id = this.Record.lr_emp_id;
    this.EMPRECORD.code = this.Record.lr_emp_code;
    this.EMPRECORD.name = this.Record.lr_emp_name;
    this.lock_record = true;
    if (this.Record.lr_edit_code.indexOf("{S}") >= 0)
      this.lock_record = false;
    if (!this.lock_record)
      this.lock_record = this.Record.lr_cancelled;
    this.GetLeaveStatus();
  }

  // Save Data
  Save(_isLevCancel: boolean) {

    this.Record.lr_is_travelling = false;
    if (this.Record.lr_type == "ON DUTY" || this.Record.lr_type == "TRAVELLING")
      this.Record.lr_is_travelling = true;

    if (_isLevCancel) {
      if (!confirm("Do you want cancell request?")) {
        return;
      }
    } else {

      if (!this.allvalid())
        return;
    }
    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.Record.lr_cancelled = _isLevCancel;
    this.Record._globalvariables = this.gs.globalVariables;
    this.ms.Save(this.Record)
      .subscribe(response => {
        this.loading = false;
        if (_isLevCancel)
          this.ms.state.InfoMessage = "Leave Cancelled";
        else
          this.ms.state.InfoMessage = "Save Complete";
        this.ms.state.mode = 'EDIT';
        this.Record.rec_mode = this.ms.state.mode;
        this.RefreshList();
        alert(this.ms.state.InfoMessage);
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
    let _num = 0;
    let _num2 = 0;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    if (this.gs.isBlank(this.Record.lr_emp_id)) {
      bret = false;
      sError += "\n\r | Emplyoee Cannot Be Blank";
    }
    if (this.gs.isBlank(this.Record.lr_from_date)) {
      bret = false;
      sError += "\n\r | From Date Cannot be Blank ";
    }

    if (this.gs.isBlank(this.Record.lr_to_date)) {
      bret = false;
      sError += "\n\r | To Date Cannot be Blank ";
    }

    if (this.gs.isBlank(this.Record.lr_join_date)) {
      bret = false;
      sError += "\n\r | Joining Date Cannot be Blank ";
    }
    _num = this.Record.lr_travelling_days + this.Record.lr_travelling_half_days;
    if (this.Record.lr_is_travelling) {
      if (_num <= 0) {
        bret = false;
        sError += "\n\r | Please enter travelling/On Duty days when Travelling or On Duty is selected.";
      }
    }
    if (_num > 0 && !this.Record.lr_is_travelling) {
      bret = false;
      sError += "\n\r | Please select Travelling or On Duty if travelling days are entered.";
    }

    _num2 = this.Record.lr_pl_days + this.Record.lr_pl_half_days;
    _num2 += this.Record.lr_sl_days + this.Record.lr_sl_half_days;
    _num2 += this.Record.lr_cl_days + this.Record.lr_cl_half_days;
    _num2 += this.Record.lr_lop_days + this.Record.lr_lop_half_days;
    _num2 += this.Record.lr_spl_days + this.Record.lr_spl_half_days;
    if (_num2 <= 0 && !this.Record.lr_is_travelling) {
      bret = false;
      sError += "\n\r | Please enter a value for at least one leave category.";
    }

    if (_num > 0 && _num2 > 0) {
      bret = false;
      sError += "\n\r | Both leave and travel cannot be applied together. ";
    }

    if (this.gs.isBlank(this.Record.lr_remarks)) {
      bret = false;
      sError += "\n\r | Reason Cannot be Blank ";
    }

    if (bret === false) {
      this.ms.state.ErrorMessage = sError;
      alert(this.ms.state.ErrorMessage);
    }
    return bret;
  }

  RefreshList() {
    if (this.ms.state.RecordList == null)
      return;
    var REC = this.ms.state.RecordList.find(rec => rec.lr_pkid == this.Record.lr_pkid);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
    }
    else {
      REC.lr_emp_code = this.Record.lr_emp_code;
      REC.lr_emp_name = this.Record.lr_emp_name;
      REC.lr_from_date = this.Record.lr_from_date;
      REC.lr_to_date = this.Record.lr_to_date;
      REC.lr_join_date = this.Record.lr_join_date;
      REC.lr_pl_days = this.Record.lr_pl_days;
      REC.lr_pl_half_days = this.Record.lr_pl_half_days;
      REC.lr_cl_days = this.Record.lr_cl_days;
      REC.lr_cl_half_days = this.Record.lr_cl_half_days;
      REC.lr_sl_days = this.Record.lr_sl_days;
      REC.lr_sl_half_days = this.Record.lr_sl_half_days;
      REC.lr_spl_days = this.Record.lr_spl_days;
      REC.lr_spl_half_days = this.Record.lr_spl_half_days;
      REC.lr_lop_days = this.Record.lr_lop_days;
      REC.lr_lop_half_days = this.Record.lr_lop_half_days;
    }
  }

  OnFocus(field: string) {
    if (field == 'lev_year' || field == 'lev_month')
      this.bChanged = false;
  }

  OnChange(field: string) {
    if (field == 'lev_year' || field == 'lev_month')
      this.bChanged = true;
    else if (field == 'lr_cancelled') {

    }
  }
  OnBlur(field: string) {
    // if (field == 'lev_year') {
    //   this.FindHolidays();
    // }
    // if (field == 'lev_month') {
    //   this.FindHolidays();
    // }
    // if (field == 'lev_lp') {
    //   this.FindDaysWorked();
    // }
    // if (field == 'lev_days_worked') {
    //   this.FindLpDays();
    // }


    if (field == 'lr_pl_days') {
      this.Record.lr_pl_days = this.gs.roundNumber(this.Record.lr_pl_days, 0);
    }
    if (field == 'lr_cl_days') {
      this.Record.lr_cl_days = this.gs.roundNumber(this.Record.lr_cl_days, 0);
    }
    if (field == 'lr_sl_days') {
      this.Record.lr_sl_days = this.gs.roundNumber(this.Record.lr_sl_days, 0);
    }
    if (field == 'lr_spl_days') {
      this.Record.lr_spl_days = this.gs.roundNumber(this.Record.lr_spl_days, 0);
    }
    if (field == 'lr_lop_days') {
      this.Record.lr_lop_days = this.gs.roundNumber(this.Record.lr_lop_days, 0);
    }
    if (field == 'lr_travelling_days') {
      this.Record.lr_travelling_days = this.gs.roundNumber(this.Record.lr_travelling_days, 0);
    }

    if (field == 'lr_pl_half_days') {
      this.Record.lr_pl_half_days = this.gs.roundNumber(this.Record.lr_pl_half_days, 0);
    }
    if (field == 'lr_cl_half_days') {
      this.Record.lr_cl_half_days = this.gs.roundNumber(this.Record.lr_cl_half_days, 0);
    }
    if (field == 'lr_sl_half_days') {
      this.Record.lr_sl_half_days = this.gs.roundNumber(this.Record.lr_sl_half_days, 0);
    }
    if (field == 'lr_spl_half_days') {
      this.Record.lr_spl_half_days = this.gs.roundNumber(this.Record.lr_spl_half_days, 0);
    }
    if (field == 'lr_lop_half_days') {
      this.Record.lr_lop_half_days = this.gs.roundNumber(this.Record.lr_lop_half_days, 0);
    }
    if (field == 'lr_travelling_half_days') {
      this.Record.lr_travelling_half_days = this.gs.roundNumber(this.Record.lr_travelling_half_days, 0);
    }

    if (field == 'lr_remarks') {
      this.Record.lr_remarks = this.Record.lr_remarks.toUpperCase();
    }
  }


  Close() {
    this.ActionHandler('LIST', '');
    this.gs.ClosePage('home');
    /// let _close: boolean = this.type == 'EMAIL-APPROVAL';
    /// this.gs.ClosePage('home', _close);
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

  GetLeaveStatus(_type: string = "") {
    this.loading = true;
    let SearchData = {
      levempid: this.Record.lr_emp_id,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      type: _type
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.GetLeaveStatus(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.lev_pl_tkn = response.lev_pl_tkn;
        this.lev_pl_bal = response.lev_pl_bal;
        this.lev_cl_tkn = response.lev_cl_tkn;
        this.lev_cl_bal = response.lev_cl_bal;
        this.lev_sl_tkn = response.lev_sl_tkn;
        this.lev_sl_bal = response.lev_sl_bal;
        if (_type == "LOV") {
          this.Record.lr_request_to_id = response.emp_hod_id;
          this.Record.lr_request_to_code = response.emp_hod_code;
          this.Record.lr_request_to_name = response.emp_hod_name;
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  ModifiedRecords(params: any) {
    var REC = this.ms.state.RecordList.find(rec => rec.lr_pkid == params.sid);
    if (REC != null) {
      REC.lr_approved_by = params.approved_by;
      REC.lr_sanctioned_by = params.sanctioned_by;
      REC.lr_rejected_by = params.rejected_by;
    }
    if (params.stype == "SAVE")
      this.lock_record = true;
  }

  MailLeaveRequest(_mailreq: any) {

    if (!confirm("Do you want to Sent Leave Request Mail?")) {
      return;
    }
    this.loading = true;
    let SearchData = {
      pkid: this.Record.lr_pkid,
      comp_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      branch_name: this.gs.globalVariables.branch_name,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_short_name,
      user_pkid: this.gs.globalVariables.user_pkid,
      report_folder: this.gs.globalVariables.report_folder,
      year_id: this.gs.globalVariables.year_pkid,
      hostname: window.location.protocol + "//" + window.location.host
    };
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.MailLeaveRequest(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (response.mailmsg)
          alert(response.mailmsg)
        else {
          // this.sDisplayName = response.emaildispname;
          // this.sToids = response.toids;
          // this.sSubject = response.subject;
          // this.sHtml = response.message;
          // this.open(_mailreq);
          this.ms.state.InfoMessage = response.mailmsg;
          alert(this.ms.state.InfoMessage);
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

}
