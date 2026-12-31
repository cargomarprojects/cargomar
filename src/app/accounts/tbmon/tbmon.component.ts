import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { TBMonReport } from '../models/tbmonreport';
import { SearchTable } from '../../shared/models/searchtable';
import { TbMonService } from '../services/tbmon.service';

@Component({
  selector: 'app-tbmon',
  templateUrl: './tbmon.component.html',
  /// providers: [AccReportService]
  providers: [TbMonService]

})


export class TbMonComponent {
  // Local Variables
  title = 'Month Wise A/c Report';

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';
  /// selectedRowIndex = -1;
  searchstring = '';

  sub: any;
  urlid: string;
  /// branch_name: string;
  /// branch_code: string;

  bCompany = false;
  bAdmin = false;
  bExcel = false;
  all: boolean = false;
  acc_sWhere: string = '';

  /// ACCRECORD: SearchTable = new SearchTable();
  /// BRRECORD: SearchTable = new SearchTable();

  /// ErrorMessage = "";

  /// mode = '';
  /// pkid = '';

  SearchData = {
    type: '',
    pkid: '',
    report_folder: '',
    company_code: '',
    year_code: '',
    hide_ho_entries: '',
    searchstring: '',
    acc_id: '',
    acc_code: '',
    acc_name: '',
    branch_code: '',
    branch_name: '',
    all: false
  };


  // Array For Displaying List
  /// RecordList: TBMonReport[] = [];
  // Single Record for add/edit/view details
  Record: TBMonReport = new TBMonReport;

  constructor(
    public ms: TbMonService,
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
    this.bExcel = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_company)
        this.bCompany = true;
      if (this.menu_record.rights_admin)
        this.bAdmin = true;
      if (this.menu_record.rights_print)
        this.bExcel = true;

    }
    this.Init();
    this.LoadCombo();
    this.InitLov();

  }
  Init() {

    /// this.branch_code = this.gs.globalVariables.branch_code;
    /// this.branch_name = this.gs.globalVariables.branch_name;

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

  InitLov() {

    /// this.ACCRECORD = new SearchTable();
    /// this.ACCRECORD.controlname = "ACCTM";
    /// this.ACCRECORD.displaycolumn = "CODE";
    /// this.ACCRECORD.type = "ACCTM";
    /// this.ACCRECORD.where = "";
    /// this.ACCRECORD.id = "";
    /// this.ACCRECORD.code = "";
    /// this.ACCRECORD.name = "";
    /// this.ACCRECORD.showlocked = true;


    /// this.BRRECORD = new SearchTable();
    /// this.BRRECORD.controlname = "BRANCH";
    /// this.BRRECORD.displaycolumn = "CODE";
    /// this.BRRECORD.type = "BRANCH";
    /// this.BRRECORD.id = "";
    /// this.BRRECORD.code = this.gs.globalVariables.branch_code;


  }

  LovSelected(_Record: SearchTable) {

    /// if (_Record.controlname == "ACCTM") {

    /// }
    if (_Record.controlname == "ACCTM") {
      this.ms.state.acc_id = _Record.id;
      this.ms.state.acc_code = _Record.code;
      this.ms.state.acc_name = _Record.name;
    }
    if (_Record.controlname == "BRANCH") {
      this.ms.state.branch_code = _Record.code;
      this.ms.state.branch_name = _Record.name;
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

    this.loading = true;

    this.ms.state.pkid = this.gs.getGuid();
    this.SearchData.type = _type;
    this.SearchData.pkid = this.ms.state.pkid;
    this.SearchData.report_folder = this.gs.globalVariables.report_folder;
    this.SearchData.company_code = this.gs.globalVariables.comp_code;
    if (this.bCompany) {
      this.SearchData.branch_code = this.ms.state.branch_code;
      this.SearchData.branch_name = this.ms.state.branch_name;
    }
    else {
      this.SearchData.branch_code = this.gs.globalVariables.branch_code;
      this.SearchData.branch_name = this.gs.globalVariables.branch_name;

    }
    this.SearchData.year_code = this.gs.globalVariables.year_code;
    this.SearchData.searchstring = this.searchstring.toUpperCase();
    this.SearchData.all = this.all;
    /// this.SearchData.acc_id = this.ACCRECORD.id;
    /// this.SearchData.acc_code = this.ACCRECORD.code;
    /// this.SearchData.acc_name = this.ACCRECORD.name;
    this.SearchData.acc_id = this.ms.state.acc_id;
    this.SearchData.acc_code = this.ms.state.acc_code;
    this.SearchData.acc_name = this.ms.state.acc_name;
    this.SearchData.hide_ho_entries = this.gs.globalVariables.hide_ho_entries;

    this.ms.state.ErrorMessage = '';
    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.TbMonReport(this.SearchData)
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




}
