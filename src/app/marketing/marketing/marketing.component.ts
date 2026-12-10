import { Component, Input, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { MarkMarketingm } from '../models/markmarketingm';
import { MarkMarketingService } from '../services/markmarketing.service';
import { SearchTable } from '../../shared/models/searchtable';
import { DateComponent } from '../../shared/date/date.component';

@Component({
  selector: 'app-marketing',
  templateUrl: './marketing.component.html',
  // providers: [MarkMarketingService]
})
export class MarketingComponent {

  // Local Variables

  title = 'Visit Detail';

  @ViewChild('_mark_visit_date') private mark_visit_date_ctrl: DateComponent;
  @ViewChild('_tabset') tabsetCtrl: any;

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;
  menu_contact_record: any;

  modal: any;
  disableSave = true;
  loading = false;
  bDocs: boolean = false;
  bDocsUpload: boolean = false;

  /// currentTab = 'LIST';
  sSubject: string;
  sMsg: string;
  cc_ids: string;
  AttachList: any[];

  old_customer_id = '';

  searchby = "";
  searchstring = '';
  /// search_datetype = 'VISIT-DATE';
  /// search_branch_code = '';
  /// search_cust_name = '';
  /// search_cust_id = '';
  /// search_user_name = '';
  /// search_user_id = '';
  /// search_salesman_name = '';
  /// search_salesman_id = '';
  /// search_leadsource = 'ALL';
  /// search_cust_conv_type = "NA";
  /// search_convrtstatus = 'ALL';
  /// search_commodity = '';
  /// status_color1 = 'blue';
  /// status_color2 = 'red';
  /// mark_mode: string = "ALL";
  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  sub: any;
  urlid: string;

  /// selectedRowIndex = 0;

  /// ErrorMessage = "";
  /// InfoMessage = "";

  ActionsRecord = {
    parent_id: '',
    title: '',
    mode_title: ' TO FOLLOW UP',
    hide_rem_caption: true,
    hide_plan: true,
    save_everyone: true,
    followupstatus: ''
  };

  ActionsRecordContact = {
    parent_id: '',
    title: '',
    mode_title: ' TO CUSTOMER INFO',
    hide_rem_caption: true,
    hide_plan: true,
    save_everyone: true,
    followupstatus: ''
  };
  /// mode = '';
  /// pkid = '';
  clientid = '';
  lock_chk_visited: boolean = false;

  // Array For Displaying List
  /// RecordList: MarkMarketingm[] = [];
  // Single Record for add/edit/view details
  Record: MarkMarketingm = new MarkMarketingm;
  /// print_format = "DETAIL";
  //to show convertion Info tab
  show_conv_info_tab: boolean = false;

  CUSTRECORD: SearchTable = new SearchTable();
  SALESMANRECORD: SearchTable = new SearchTable();
  IsCompany: boolean = false;
  IsAdmin: boolean = false;
  CanAddContacts: boolean = false;
  bPrint: boolean = false;
  bEmail: boolean = false;
  IsHeader: boolean = true;
  bUpdateJob: boolean = false;
  // IsAppointment: boolean = false;

  constructor(
    private modalService: NgbModal,
    public ms: MarkMarketingService,
    private route: ActivatedRoute,
    public gs: GlobalService

  ) {


    /// this.page_count = 0;
    /// this.page_rows = 25;
    /// this.page_current = 0;


    this.InitLov();


    // URL Query Parameter
    this.sub = this.route.queryParams.subscribe(params => {
      if (params["parameter"] != "") {
        var options = JSON.parse(params["parameter"]);
        if (this.type != options.type)
          this.InitCompleted = false;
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

    /// to load add/edit screen when selected
    if (this.ms.state.mode == "ADD")
        this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
        this.ActionHandler('EDIT', this.ms.state.pkid);
    if (this.gs.globalVariables.user_code == "ADMIN")
      this.bUpdateJob = true;
  }

  InitComponent() {
    this.searchby = "NA";
    this.CanAddContacts = false;
    this.IsAdmin = false;
    this.IsCompany = false;
    this.bPrint = false;
    this.bEmail = false;
    this.bDocs = false;
    this.bUpdateJob = false;
    /// if (this.type == "VISIT") {

    ///   // this.gs.globalData.mark_fromdate = this.gs.defaultValues.monthbegindate;
    ///   // this.gs.globalData.mark_todate = this.gs.defaultValues.today;
    /// }
    /// else {
    ///   // this.ms.state.mark_fromdate = this.gs.defaultValues.today;
    ///   // this.ms.state.mark_todate = this.getFuturedate(30);
    /// }
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_admin)
        this.IsAdmin = true;
      if (this.menu_record.rights_company)
        this.IsCompany = true;
      if (this.menu_record.rights_print)
        this.bPrint = true;
      if (this.menu_record.rights_email)
        this.bEmail = true;
      if (this.menu_record.rights_docs)
        this.bDocs = true;
      if (this.menu_record.rights_approval.toString().includes("{UPDATE-JOB}"))
        this.bUpdateJob = true;
    }
    /// if (this.gs.globalVariables.user_code == "ADMIN")
    ///   this.bUpdateJob = true;
    this.menu_contact_record = this.gs.getMenu("MARKCONTACTS");
    if (this.menu_contact_record) {
      if (this.menu_contact_record.rights_add)
        this.CanAddContacts = true;
    }

    this.LoadCombo();
    this.InitCompleted = true;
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

    this.CUSTRECORD = new SearchTable();
    this.CUSTRECORD.controlname = "CUSTOMER";
    this.CUSTRECORD.displaycolumn = "NAME";
    this.CUSTRECORD.type = "MARKETING CONTACT";
    this.CUSTRECORD.id = "";
    this.CUSTRECORD.code = "";
    this.CUSTRECORD.name = "";

    this.SALESMANRECORD = new SearchTable();
    this.SALESMANRECORD.controlname = "SALESMAN";
    this.SALESMANRECORD.displaycolumn = "NAME";
    this.SALESMANRECORD.type = "SALESMAN";
    this.SALESMANRECORD.id = "";
    this.SALESMANRECORD.code = "";
    this.SALESMANRECORD.name = "";

  }



  LoadCombo() {

    // this.loading = true;
    // let SearchData = {
    //   type: 'type',
    //   comp_code: this.gs.globalVariables.comp_code,
    //   branch_code: this.gs.globalVariables.branch_code
    // };

    // this.ErrorMessage = '';
    // this.InfoMessage = '';
    // this.ms.LoadDefault(SearchData)
    //   .subscribe(response => {
    //     this.loading = false;
    //     this.List("NEW");
    //   },
    //     error => {
    //       this.loading = false;
    //       this.ErrorMessage = this.gs.getError(error);
    //     });
  }


  LovSelected(_Record: any) {

    if (_Record.controlname == "SALESMAN") {
      this.Record.mark_jointsalesman_id = _Record.id;
      this.Record.mark_jointsalesman_name = _Record.name;
    }

    if (_Record.controlname == "CUSTOMER") {
      if (this.Record.mark_customer_id != _Record.id)
        this.Record.rec_category = "";
      this.Record.mark_customer_id = _Record.id;
      this.Record.mark_customer_name = _Record.name;
      this.Record.mark_contact_person = _Record.col5;

      if (this.old_customer_id != this.Record.mark_customer_id) {
        this.old_customer_id = this.Record.mark_customer_id;
        this.Record.mark_conv_type = _Record.col11;
        if (_Record.col11 == "")
          this.Record.mark_conv_type = "NA";
        if (_Record.col11 == "NEW CUSTOMER")
          this.Record.mark_conv_type = "REGULAR";
        this.GetCustDet(this.Record.mark_customer_id)
      }

      this.ActionsRecordContact.parent_id = this.Record.mark_customer_id;
    }

    if (_Record.controlname == "BR") {
      this.ms.state.search_branch_code = _Record.code;
    }
    if (_Record.controlname == "CONTACT") {
      this.ms.state.search_cust_id = _Record.id;
      this.ms.state.search_cust_name = _Record.name;
    }
    if (_Record.controlname == "USER") {
      this.ms.state.search_user_id = _Record.id;
      this.ms.state.search_user_name = _Record.name;
    }
    if (_Record.controlname == "SMAN") {
      this.ms.state.search_salesman_id = _Record.id;
      this.ms.state.search_salesman_name = _Record.name;
    }

  }


  GetCustDet(Id: string) {

    this.loading = true;
    let SearchData = {
      pkid: Id,
      user_pkid: this.gs.globalVariables.user_pkid
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.GetCustDet(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.Record.mark_contact_source = response.source;
        if (this.gs.isBlank(this.Record.mark_contact_source))
          this.Record.mark_contact_source = "NA";
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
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
      this.ActionsRecord.parent_id = this.ms.state.pkid;
      this.ActionsRecord.followupstatus = this.ms.state.status_color1;
    }
    else if (action === 'EDIT') {
      this.ms.state.currentTab = 'DETAILS';
      this.ms.state.mode = 'EDIT';
      this.ResetControls();
      this.ms.state.pkid = id;
      this.GetRecord(id);
      this.ActionsRecord.parent_id = id;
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

    return this.disableSave;

  }

  // Query List Data
  List(_type: string) {

    if (this.searchby == "NA")
      this.searchstring = "";
    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      filter_source: 'LIST',
      searchby: this.searchby,
      searchstring: this.searchstring.toUpperCase(),
      iscompany: this.IsCompany,
      isadmin: this.IsAdmin,
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount,
      filter_from_date: '',
      filter_to_date: '',
      filter_branch_id: '',
      filter_user_id: '',
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      user_code: this.gs.globalVariables.user_code,
      user_pkid: this.gs.globalVariables.user_pkid,
      from_date: this.ms.state.mark_fromdate,
      to_date: this.ms.state.mark_todate,
      report_folder: this.gs.globalVariables.report_folder,
      isheader: this.IsHeader,
      print_format: this.ms.state.print_format,
      search_datetype: this.ms.state.search_datetype,
      search_branch_code: this.ms.state.search_branch_code,
      search_cust_id: this.ms.state.search_cust_id,
      search_cust_name: this.ms.state.search_cust_name,
      search_user_id: this.ms.state.search_user_id,
      search_user_name: this.ms.state.search_user_name,
      search_salesman_id: this.ms.state.search_salesman_id,
      search_salesman_name: this.ms.state.search_salesman_name,
      search_commodity: this.ms.state.search_commodity,
      search_leadsource: this.ms.state.search_leadsource,
      search_convrtstatus: this.ms.state.search_convrtstatus,
      search_cust_conv_type: this.ms.state.search_cust_conv_type,
      mark_mode: this.ms.state.mark_mode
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
    this.lock_chk_visited = false;
    this.ms.state.pkid = this.gs.getGuid();
    this.Record = new MarkMarketingm();
    this.Record.mark_pkid = this.ms.state.pkid;
    this.Record.mark_source = this.type;
    this.Record.mark_mode = "PERSONAL VISIT";
    this.Record.rec_category = "";
    this.Record.mark_visit_date = "";
    this.Record.mark_result = "";
    this.Record.mark_next_action = "";
    this.Record.mark_next_visit_date = "";
    this.Record.mark_contact_person = "";
    this.Record.mark_oldcustomer_id = "";
    this.Record.mark_customer_id = "";
    this.Record.mark_customer_name = "";
    this.Record.mark_user_id = this.gs.globalVariables.user_pkid;
    this.Record.mark_user_name = "";
    this.Record.branch_name = "";
    this.Record.mobile = "";
    this.Record.email = "";
    this.Record.target = "";
    this.Record.mark_competition = "";
    this.Record.mark_nomination = "";
    this.Record.mark_last_shipment = "";
    this.Record.mark_agent_name = "";
    this.Record.mark_commodity = "";
    this.Record.mark_next_visit_status = "FOLLOW UP REQUIRED";
    this.Record.rec_mode = this.ms.state.mode;
    this.Record.rec_created_date = "";
    this.Record.rec_created_by = "";
    this.Record.mark_parent_id = "";

    this.Record.mark_conv_type = "NA";
    this.Record.mark_conv_date = "";
    this.Record.mark_conv_vol = 0;
    this.Record.mark_conv_unit = "NA";
    this.Record.mark_cont_cust_id = "";
    this.Record.mark_cont_cust_code = "";
    this.Record.mark_cont_cust_name = "";
    this.Record.mark_appointment_date = "";
    this.Record.mark_contact_source = "NA";

    this.old_customer_id = '';

    if (this.type == 'VISIT')
      this.Record.mark_visited_b = true;
    else
      this.Record.mark_visited_b = false;

    this.InitLov();
  }

  // Load a single Record for VIEW/EDIT
  GetRecord(Id: string) {

    this.loading = true;
    let SearchData = {
      pkid: Id,
      user_pkid: this.gs.globalVariables.user_pkid,
      status_color1: this.ms.state.status_color1
    };

    this.old_customer_id = '';

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.GetRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.LoadData(response.record);
        for (let rec of this.ms.state.RecordList.filter(rec => rec.mark_pkid == Id)) {
          rec.mark_followupstatus = response.followupstatus;
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  LoadData(_Record: MarkMarketingm) {
    this.Record = _Record;
    this.Record.rec_mode = "EDIT";

    this.InitLov();


    this.old_customer_id = this.Record.mark_customer_id.toString();

    this.SALESMANRECORD.id = this.Record.mark_jointsalesman_id.toString();
    this.SALESMANRECORD.name = this.Record.mark_jointsalesman_name;

    this.CUSTRECORD.id = this.Record.mark_customer_id.toString();
    this.CUSTRECORD.name = this.Record.mark_customer_name;
    this.ActionsRecordContact.parent_id = this.Record.mark_customer_id;
    if (this.Record.mark_user_id == this.gs.globalVariables.user_pkid)
      this.ActionsRecord.followupstatus = this.ms.state.status_color1;
    else
      this.ActionsRecord.followupstatus = this.ms.state.status_color2;

    if (this.Record.mark_visited == 'Y')
      this.lock_chk_visited = true;
    else
      this.lock_chk_visited = false;
    if (this.Record.mark_conv_type == 'REACTIVATED' || this.Record.mark_conv_type == 'NEW CUSTOMER')
      this.show_conv_info_tab = true;
    else
      this.show_conv_info_tab = false;
  }

  loadVisit() {
    this.loading = true;
    let SearchData = {
      user_pkid: this.gs.globalVariables.user_pkid,
      branch_code: this.gs.globalVariables.branch_code,
      customer_id: this.Record.mark_customer_id,
      mark_pkid: this.Record.mark_pkid
    };

    this.ms.LoadVisit(SearchData)
      .subscribe(response => {
        this.loading = false;
        let mRow = response.record;
        if (mRow != null) {
          if (!this.gs.isBlank(mRow.mark_agent_name))
            this.Record.mark_agent_name = mRow.mark_agent_name;
          if (!this.gs.isBlank(mRow.mark_competition))
            this.Record.mark_competition = mRow.mark_competition;
          if (!this.gs.isBlank(mRow.mark_deciding_person))
            this.Record.mark_deciding_person = mRow.mark_deciding_person;
          if (!this.gs.isBlank(mRow.mark_last_shipment))
            this.Record.mark_last_shipment = mRow.mark_last_shipment;
          if (!this.gs.isBlank(mRow.mark_nomination))
            this.Record.mark_nomination = mRow.mark_nomination;
          if (!this.gs.isBlank(mRow.mark_commodity))
            this.Record.mark_commodity = mRow.mark_commodity;
          if (!this.gs.isBlank(mRow.mark_contact_person))
            this.Record.mark_contact_person = mRow.mark_contact_person;
          if (!this.gs.isBlank(mRow.rec_category))
            this.Record.rec_category = mRow.rec_category;
        }
        // this.ErrorMessage = this.title;
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        }
      );
  }


  // Save Data
  Save() {
    if (!this.allvalid()) {
      alert(this.ms.state.ErrorMessage);
      return;
    }

    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.Record.mark_source = this.type;
    this.Record._globalvariables = this.gs.globalVariables;

    this.ms.Save(this.Record)
      .subscribe(response => {
        this.loading = false;
        if (this.ms.state.mode == "ADD") {
          this.Record.mark_id = response.mark_id;
          this.Record.branch_name = this.gs.globalVariables.branch_name;
          this.Record.mark_user_name = this.gs.globalVariables.user_code;
          this.Record.mark_oldcustomer_id = this.Record.mark_customer_id;
          this.Record.rec_version = response.rec_version;
        }
        this.ms.state.mode = 'EDIT';
        this.Record.rec_mode = this.ms.state.mode;
        this.ms.state.InfoMessage = "Save Complete";
        if (response.savemsg)
          this.ms.state.InfoMessage += response.savemsg;

        if (!this.gs.isBlank(this.tabsetCtrl))
          this.tabsetCtrl.select('FollowUp');
        if (this.type == 'PLANNING')
          this.lock_chk_visited = response.mark_visited_b;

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
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';

    if (this.Record.rec_mode == "EDIT" && this.Record.mark_user_id != this.gs.globalVariables.user_pkid) {
      bret = false;
      sError = " | Cannot Edit Other User Visit Info";
    }

    if (bret === false)
      this.ms.state.ErrorMessage = sError;
    return bret;
  }

  Isnumeric(i: any) {

    if (i >= 0 && i <= 9) {
      return true;
    }
    else {
      return false;
    }

  }

  RefreshList() {

    if (this.ms.state.RecordList == null)
      return;
    var REC = this.ms.state.RecordList.find(rec => rec.mark_pkid == this.Record.mark_pkid);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
      REC = this.ms.state.RecordList.find(rec => rec.mark_pkid == this.Record.mark_pkid);
      REC.mark_visit_date = this.mark_visit_date_ctrl.GetDisplayDate();
    }
    else {
      // REC.branch_name = this.Record.branch_name;
      REC.mark_user_name = this.Record.mark_user_name;
      REC.mark_visit_date = this.mark_visit_date_ctrl.GetDisplayDate();
      REC.mark_customer_name = this.Record.mark_customer_name;
      REC.mark_contact_person = this.Record.mark_contact_person;

      REC.mark_mode = this.Record.mark_mode;
      REC.mark_customer_name = this.Record.mark_customer_name;
      REC.mark_cont_remarks = this.Record.mark_cont_remarks;
      REC.mark_lead_source = this.Record.mark_lead_source;
      REC.mark_cont_converted = this.Record.mark_cont_converted;
      REC.mark_commodity = this.Record.mark_commodity;
      REC.mark_next_action = this.Record.mark_next_action;

      REC.mark_conv_date = this.Record.mark_conv_date;
      REC.mark_conv_vol = this.Record.mark_conv_vol;
      REC.mark_conv_unit = this.Record.mark_conv_unit;


    }
  }

  RemoveList(event: any) {
    if (event.selected) {
      
      this.loading = true;
      let SearchData = {
        pkid: event.id
      };

      this.ms.state.ErrorMessage = '';
      this.ms.state.InfoMessage = '';
      this.ms.DeleteRecord(SearchData)
        .subscribe(response => {
          this.loading = false;
          this.ms.state.RecordList.splice(this.ms.state.RecordList.findIndex(rec => rec.mark_pkid == event.id), 1);
        },
          error => {
            this.loading = false;
            alert(this.gs.getError(error));
          });
    }
  }

  OnBlur(field: string) {

    if (field == 'mark_time_visit') {
      this.Record.mark_time_visit = this.Record.mark_time_visit.toUpperCase();
    }
    if (field == 'mark_contact_person') {
      this.Record.mark_contact_person = this.Record.mark_contact_person.toUpperCase();
    }
    if (field == 'mark_deciding_person') {
      this.Record.mark_deciding_person = this.Record.mark_deciding_person.toUpperCase();
    }
    if (field == 'mark_agent_name') {
      this.Record.mark_agent_name = this.Record.mark_agent_name.toUpperCase();
    }
    if (field == 'mark_commodity') {
      this.Record.mark_commodity = this.Record.mark_commodity.toUpperCase();
    }
    if (field == 'mark_competition') {
      this.Record.mark_competition = this.Record.mark_competition.toUpperCase();
    }
    if (field == 'mark_nomination') {
      this.Record.mark_nomination = this.Record.mark_nomination.toUpperCase();
    }
    if (field == 'mark_last_shipment') {
      this.Record.mark_last_shipment = this.Record.mark_last_shipment.toUpperCase();
    }
    if (field == 'mark_result') {
      this.Record.mark_result = this.Record.mark_result.toUpperCase();
    }
    if (field == 'mark_next_action') {
      this.Record.mark_next_action = this.Record.mark_next_action.toUpperCase();
    }

    if (field == 'searchstring') {
      this.searchstring = this.searchstring.toUpperCase();
    }
    if (field == 'search_commodity') {
      this.ms.state.search_commodity = this.ms.state.search_commodity.toUpperCase();
    }

  }

  Close() {
    this.ActionHandler('LIST', '');
    this.gs.ClosePage('home');
  }

  AddClient(content: any) {
    this.clientid = '';
    this.open(content);
  }

  EditClient(content: any) {
    this.clientid = this.Record.mark_customer_id;
    this.open(content);
  }


  open(content: any) {
    this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
  }

  ShowDocuments(doc: any, _rec: MarkMarketingm = null) {
    this.ms.state.ErrorMessage = '';
    this.bDocsUpload = true;
    if (_rec != null) {
      this.ms.state.pkid = _rec.mark_pkid;
      this.bDocsUpload = false;
    }
    this.open(doc);
  }

  actionsChanged(comments: any, _rec: MarkMarketingm) {
    if (comments.saction == "SAVE") {
      for (let rec of this.ms.state.RecordList.filter(rec => rec.mark_pkid == _rec.mark_pkid)) {
        rec.mark_followupcount = comments.sfollowupcount;
        if (comments.sfollowupstatus)
          rec.mark_followupstatus = comments.sfollowupstatus;
      }
    }
  }

  actionsChanged2(comments: any, _rec: MarkMarketingm) {
    if (comments.saction == "SAVE") {
      for (let rec of this.ms.state.RecordList.filter(rec => rec.mark_pkid == _rec.mark_pkid)) {
        rec.mark_cust_infocount = comments.sfollowupcount;
      }
    }
  }

  getFuturedate(_days: number) {
    var nDate = new Date();
    nDate.setDate(nDate.getDate() + _days);
    return nDate.toISOString().slice(0, 10);
  }


  EmailVisitDetails(emailsent: any) {
    this.ms.state.ErrorMessage = ''
    if (this.ms.state.pkid.length <= 0) {
      this.ms.state.ErrorMessage = "\n\r | Invalid ID";
    }
    if (this.ms.state.ErrorMessage.length > 0) {
      alert(this.ms.state.ErrorMessage);
      return;
    }

    let SearchData = {
      pkid: '',
      report_folder: '',
      company_code: '',
      branch_code: '',
      user_code: '',
      user_name: '',
      user_pkid: '',
      root_folder: '',
      salesperson: '',
      appointment_date: ''
    }

    SearchData.pkid = this.ms.state.pkid;
    SearchData.report_folder = this.gs.globalVariables.report_folder;
    SearchData.company_code = this.gs.globalVariables.comp_code;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.user_code = this.gs.globalVariables.user_code;
    SearchData.user_name = this.gs.globalVariables.user_name;
    SearchData.user_pkid = this.gs.globalVariables.user_pkid;
    SearchData.root_folder = this.gs.defaultValues.root_folder;
    SearchData.salesperson = this.Record.mark_user_name;
    SearchData.appointment_date = this.Record.mark_appointment_date;

    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.EmailVisitDetails(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.AttachList = new Array<any>();
        this.sSubject = response.subject;
        this.sMsg = response.msg;
        this.cc_ids = response.cc_id;
        this.open(emailsent);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

}
