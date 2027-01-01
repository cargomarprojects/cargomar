
import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';

import { ActivatedRoute } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';
import { payhistoryReport } from '../models/payhistory';
import { SearchTable } from '../../shared/models/searchtable';
import { AgentPayHistoryService } from '../services/agentpayhistory.service';


@Component({
  selector: 'app-agentpayhistory',
  templateUrl: './agentpayhistory.component.html',
  providers: [AgentPayHistoryService]
})


export class AgentPayHistoryComponent {
  // Local Variables 
  title = 'Payment History Report';

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';

  searchstring = '';

  sub: any;
  urlid: string;
  branch_name: string;
  branch_code: string;

  isoverdue: boolean = false;
  bCompany = false;
  bAdmin = false;
  all: boolean = false;
  detail: boolean = false;

  /// to_date: string;
  /// from_date: string;
  intrest: string;
  credit_days: string;

  /// AGENTRECORD: SearchTable = new SearchTable();

  /// ErrorMessage = "";

  /// mode = '';
  /// pkid = '';

  SearchData = {
    type: '',
    pkid: '',
    report_folder: '',
    company_code: '',
    year_code: '',
    searchstring: '',
    to_date: '',
    from_date: '',
    acc_id: '',
    acc_name: '',
    branch_code: '',
    branch_name: '',
    intrest: '',
    credit_days: '',
    isoverdue: false,
    all: false,
    detail: false,
  };


  // Array For Displaying List
  /// RecordList: payhistoryReport[] = [];
  // Single Record for add/edit/view details
  Record: payhistoryReport = new payhistoryReport;

  constructor(
    /// private mainService: AccReportService,
    public ms: AgentPayHistoryService,
    private route: ActivatedRoute,
    private gs: GlobalService
  ) {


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
  }

  InitComponent() {
    this.bCompany = false;
    this.bAdmin = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_company)
        this.bCompany = true;
      if (this.menu_record.rights_admin)
        this.bAdmin = true;
    }
    /// this.from_date = this.gs.defaultValues.monthbegindate;
    /// this.to_date = this.gs.defaultValues.today;


    this.Init();
    this.LoadCombo();
    this.InitLov();

  }
  Init() {

    this.branch_code = this.gs.globalVariables.branch_code;
    this.branch_name = this.gs.globalVariables.branch_name;

  }
  // Destroy Will be called when this component is closed
  ngOnDestroy() {
    this.sub.unsubscribe();
  }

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

  agent_where = " CUST_IS_AGENT = 'Y' ";

  InitLov() {

    /// this.AGENTRECORD = new SearchTable();
    /// this.AGENTRECORD.controlname = "AGENT";
    /// this.AGENTRECORD.displaycolumn = "CODE";
    /// this.AGENTRECORD.type = "CUSTOMER";
    /// this.AGENTRECORD.where = " CUST_IS_AGENT = 'Y' ";
    /// this.AGENTRECORD.id = "";
    /// this.AGENTRECORD.code = "";
    /// this.AGENTRECORD.name = "";

  }

  LovSelected(_Record: SearchTable) {

    if (_Record.controlname == "AGENT") {
      this.ms.state.agent_id = _Record.id;
      this.ms.state.agent_code = _Record.code;
      this.ms.state.agent_name = _Record.name;
    }


  }


  LoadCombo() {
  }


  //function for handling LIST/NEW/EDIT Buttons
  ActionHandler(action: string, id: string) {
    this.ms.state.ErrorMessage = '';
    if (action == 'LIST') {
      this.ms.state.mode = '';
      this.ms.state.pkid = '';
      this.ms.state.currentTab = 'LIST';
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

    if (this.ms.state.to_date.trim().length <= 0) {
      this.ms.state.ErrorMessage = 'To Date Cannot Be Blank';
      alert(this.ms.state.ErrorMessage);
      return;
    }
    if (this.ms.state.from_date.trim().length <= 0) {
      this.ms.state.ErrorMessage = 'From Date Cannot Be Blank';
      alert(this.ms.state.ErrorMessage);
      return;
    }

    this.loading = true;

    this.ms.state.pkid = this.gs.getGuid();
    this.SearchData.type = _type;
    this.SearchData.pkid = this.ms.state.pkid;
    this.SearchData.report_folder = this.gs.globalVariables.report_folder;
    this.SearchData.company_code = this.gs.globalVariables.comp_code;
    this.SearchData.branch_code = this.gs.globalVariables.branch_code;
    this.SearchData.branch_name = this.gs.globalVariables.branch_name;
    this.SearchData.year_code = this.gs.globalVariables.year_code;
    this.SearchData.searchstring = this.searchstring.toUpperCase();
    this.SearchData.to_date = this.ms.state.to_date;
    this.SearchData.from_date = this.ms.state.from_date;
    /// this.SearchData.acc_id = this.AGENTRECORD.id;
    /// this.SearchData.acc_name = this.AGENTRECORD.name;
    this.SearchData.acc_id = this.ms.state.agent_id;
    this.SearchData.acc_name = this.ms.state.agent_name;
    this.SearchData.detail = this.detail;

    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.state.ErrorMessage = '';
    //BLAccounts/AgentPayHistoryService/List
    this.ms.AgentPayHistory(this.SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == 'EXCEL')
          this.Downloadfile(response.reportfile, _type, response.filedisplayname);
        else {
          this.ms.state.RecordList = response.list;
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }


  // Downloadfile(_type: string) {
  //   this.gs.DownloadFile(this.gs.globalVariables.report_folder, this.pkid, _type);
  // }
  Downloadfile(filename: string, filetype: string, filedisplayname: string) {
    this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
  }
  OnChange(field: string) {
    /// this.RecordList = null;
    this.ms.state.RecordList = [];

  }

  Close() {
    this.gs.ClosePage('home');
  }

  //showRemarks(rec: payhistoryReport) {
  //  if (rec.pkid == null)
  //    return;
  //  if (rec.pkid !== '') {
  //    rec.displayed = !rec.displayed;
  //  }
  //}


}
