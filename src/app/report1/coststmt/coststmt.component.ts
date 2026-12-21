import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { SearchTable } from '../../shared/models/searchtable';
import { Coststmt } from '../models/coststmt';
import { CoststmtService } from '../services/coststmt.service';
/// import { RepService } from '../services/report.service';

@Component({
  selector: 'app-coststmt',
  templateUrl: './coststmt.component.html',
  /// providers: [RepService]
  providers: [CoststmtService]
})

export class CoststmtComponent {
  title = 'Cost Statement Report'



  @Input() menuid: string = '';
  @Input() type: string = '';

  InitCompleted: boolean = false;
  menu_record: any;
  sub: any;
  urlid: string;
  /// selectedRowIndex = 0;
  /// ErrorMessage = "";
  /// mode = '';
  /// pkid = '';

  rec_category: string = "";
  type_date: string = '';
  /// from_date: string = '';
  /// to_date: string = '';
  branch_name: string;
  branch_code: string;
  job_type: string;

  /// agent_id: string;
  /// agent_code: string;
  /// agent_name: string;
  /// curr_id: string;
  /// curr_code: string;


  disableSave = true;
  bCompany = false;
  all: boolean = false;
  loading = false;
  /// currentTab = 'LIST';
  searchstring = '';
  /// showinr: boolean = false;
  showinrList: boolean = false;

  SearchData = {
    type: '',
    rec_category: '',
    pkid: '',
    report_folder: '',
    company_code: '',
    branch_code: '',
    branch_name: '',
    year_code: '',
    searchstring: '',
    from_date: '',
    to_date: '',
    type_date: '',
    job_type: '',
    agent_id: '',
    agent_code: '',
    agent_name: '',
    curr_id: '',
    curr_code: '',
    all: false,
    showinr: false
  };

  // Array For Displaying List
  /// RecordList: Coststmt[] = [];
  // Single Record for add/edit/view details
  Record: Coststmt = new Coststmt;

  // BRRECORD: SearchTable = new SearchTable();

  /// AGENTRECORD: SearchTable = new SearchTable();
  /// CURRECORD: SearchTable = new SearchTable();


  constructor(
    public ms: CoststmtService,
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

        this.rec_category = this.type;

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
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_company)
        this.bCompany = true;
    }


    this.Init();
    this.initLov();
    this.LoadCombo();
  }

  Init() {

    this.type_date = "DATE";
    this.job_type = "ALL";
    /// this.RecordList = null;
    this.branch_code = this.gs.globalVariables.branch_code;
    this.branch_name = this.gs.globalVariables.branch_name;
    /// this.from_date = this.gs.globalVariables.year_start_date;
    /// this.to_date = this.gs.globalVariables.year_end_date;

    /// this.agent_id = '';
    /// this.agent_name = '';
    /// this.curr_id = '';
    /// this.curr_code = '';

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

  initLov(caption: string = '') {

    //this.BRRECORD = new SearchTable();
    //this.BRRECORD.controlname = "BRANCH";
    //this.BRRECORD.displaycolumn = "CODE";
    //this.BRRECORD.type = "BRANCH";
    //this.BRRECORD.id = "";
    //this.BRRECORD.code = this.gs.globalVariables.branch_code;

    /// this.AGENTRECORD = new SearchTable();
    /// this.AGENTRECORD.controlname = "AGENT";
    /// this.AGENTRECORD.where = " CUST_IS_AGENT = 'Y' ";
    /// this.AGENTRECORD.displaycolumn = "NAME";
    /// this.AGENTRECORD.type = "CUSTOMER";
    /// this.AGENTRECORD.id = "";
    /// this.AGENTRECORD.code = "";
    /// this.AGENTRECORD.name = "";

    /// this.CURRECORD = new SearchTable();
    /// this.CURRECORD.controlname = "CURRENCY";
    /// this.CURRECORD.displaycolumn = "CODE";
    /// this.CURRECORD.type = "CURRENCY";
    /// this.CURRECORD.id = "";
    /// this.CURRECORD.code = "";
    /// this.CURRECORD.name = "";


  }

  LovSelected(_Record: SearchTable) {
    // Company Settings
    if (_Record.controlname == "BRANCH") {
      this.branch_code = _Record.code;
      this.branch_name = _Record.name;

    }

    if (_Record.controlname == "AGENT") {
      this.ms.state.agent_id = _Record.id;
      this.ms.state.agent_code = _Record.code;
      this.ms.state.agent_name = _Record.name;
    }
    if (_Record.controlname == "CURRENCY") {
      this.ms.state.curr_id = _Record.id;
      this.ms.state.curr_code = _Record.code;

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

    this.ms.state.ErrorMessage = '';
    if (this.ms.state.from_date.trim().length <= 0) {
      this.ms.state.ErrorMessage = "From Date Cannot Be Blank";
      alert(this.ms.state.ErrorMessage);
      return;
    }
    if (this.ms.state.to_date.trim().length <= 0) {
      this.ms.state.ErrorMessage = "To Date Cannot Be Blank";
      alert(this.ms.state.ErrorMessage);
      return;
    }

    if (this.ms.state.curr_id.trim().length <= 0) {
      this.ms.state.ErrorMessage = "Currency Cannot Be Blank";
      alert(this.ms.state.ErrorMessage);
      return;
    }
    if (this.ms.state.agent_id.trim().length <= 0) {
      this.ms.state.ErrorMessage = "Agent Cannot Be Blank";
      alert(this.ms.state.ErrorMessage);
      return;
    }

    this.showinrList = this.ms.state.showinr;

    this.loading = true;
    this.ms.state.pkid = this.gs.getGuid();
    this.SearchData.pkid = this.ms.state.pkid;
    this.SearchData.report_folder = this.gs.globalVariables.report_folder;
    this.SearchData.company_code = this.gs.globalVariables.comp_code;
    this.SearchData.branch_code = this.gs.globalVariables.branch_code;
    this.SearchData.branch_name = this.gs.globalVariables.branch_name;
    this.SearchData.year_code = this.gs.globalVariables.year_code;
    this.SearchData.searchstring = this.searchstring.toUpperCase();
    this.SearchData.type = _type;
    this.SearchData.rec_category = this.rec_category;
    this.SearchData.type_date = this.type_date;
    this.SearchData.from_date = this.ms.state.from_date;
    this.SearchData.to_date = this.ms.state.to_date;
    this.SearchData.job_type = this.job_type;

    this.SearchData.agent_id = this.ms.state.agent_id;
    this.SearchData.agent_name = this.ms.state.agent_name;
    this.SearchData.agent_code = this.ms.state.agent_code;
    this.SearchData.curr_id = this.ms.state.curr_id;
    this.SearchData.curr_code = this.ms.state.curr_code;
    this.SearchData.showinr = this.ms.state.showinr;
    //this.SearchData.all = this.all;

    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.state.ErrorMessage = '';
    this.ms.CostStmtList(this.SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == 'EXCEL')
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
        else {
          this.ms.state.RecordList = response.list;
        }
      },
        error => {
          this.loading = false;
          /// this.RecordList = null;
          this.ms.state.RecordList = [];
          this.ms.state.ErrorMessage = this.gs.getError(error);
        });
  }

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



}
