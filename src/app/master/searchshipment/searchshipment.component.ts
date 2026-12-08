  import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { SearchTable } from '../../shared/models/searchtable';
import { SearchShipment } from '../models/searchshipment';
import { SearchShipmentService } from '../services/searchshipment.service';

@Component({
  selector: 'app-searchshipment',
  templateUrl: './searchshipment.component.html',
  providers: [SearchShipmentService]
})

export class SearchShipmentComponent {
  title = 'Search Shipment'

  @Input() menuid: string = '';
  @Input() type: string = '';

  InitCompleted: boolean = false;
  menu_record: any;
  sub: any;
  urlid: string;

  /// ErrorMessage = "";
  /// mode = '';
  /// pkid = '';
  rec_category: string = "";
  /// branch_name: string;
  /// branch_code: string;
  job_type: string;
  /// shipper: string = "";
  /// consignee: string = "";
  /// agent: string = "";
  /// from_date: string = '';
  /// to_date: string = '';
  /// hbltype: string = 'ALL';
  /// report_format: string = 'GENERAL-SEARCH';

  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  disableSave = true;
  bCompany = false;
  loading = false;


  /// all: boolean = false;

  /// currentTab = 'LIST';
  searchstring = '';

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
    shipper: '',
    consignee: '',
    page_count: 0,
    page_current: 0,
    page_rows: 0,
    page_rowcount: 0,
    agent: '',
    from_date: '',
    to_date: '',
    all: false,
    hbltype: '',
    report_format: ''
  };

  // Array For Displaying List
  /// RecordList: SearchShipment[] = [];
  // Single Record for add/edit/view details
  Record: SearchShipment = new SearchShipment;

  /// BRRECORD: SearchTable = new SearchTable();

  constructor(
    public ms: SearchShipmentService,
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

    // if(!this.ms.state.Initialized){
    //   this.List('NEW');
    //   this.ms.state.Initialized = true;
    // }
    /// to load add/edit screen when selected
    if (this.ms.state.mode == "ADD")
        this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
        this.ActionHandler('EDIT', this.ms.state.pkid)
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
    // this.hbltype = "ALL";
    this.job_type = "ALL";
    // this.RecordList = null;
    // this.shipper = "";
    // this.consignee = "";
    // this.branch_code = this.gs.globalVariables.branch_code;
    // this.branch_name = this.gs.globalVariables.branch_name;
    // this.page_count = 0;
    // this.page_rows = 15;
    // this.page_current = 0;

  }

  // Destroy Will be called when this component is closed
  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  ngAfterViewInit() {
    this.restoreRowPosition();
  }

  restoreRowPosition() {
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

  initLov(caption: string = '') {

    /// this.BRRECORD = new SearchTable();
    /// this.BRRECORD.controlname = "BRANCH";
    /// this.BRRECORD.displaycolumn = "CODE";
    /// this.BRRECORD.type = "BRANCH";
    /// this.BRRECORD.id = "";
    /// this.BRRECORD.code = this.gs.globalVariables.branch_code;
  }

  LovSelected(_Record: SearchTable) {
    // Company Settings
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
      this.restoreRowPosition();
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

    if (_type != 'EXCEL') {
      if (this.ms.state.report_format == "SBBE-COUNT" || this.ms.state.report_format == "SEABL" || this.ms.state.report_format == "AIRBL") {
        this.ms.state.ErrorMessage = "Please use Excel option......... ";
        alert(this.ms.state.ErrorMessage);
        return;
      }
    }

    if (this.ms.state.report_format == "SBBE-COUNT" || this.ms.state.report_format == "SEABL" || this.ms.state.report_format == "AIRBL") {
      if (this.gs.isBlank(this.ms.state.from_date)) {
        this.ms.state.ErrorMessage = "From date cannot be blank ";
        alert(this.ms.state.ErrorMessage);
        return;
      }
      if (this.gs.isBlank(this.ms.state.to_date)) {
        this.ms.state.ErrorMessage = "To date cannot be blank ";
        alert(this.ms.state.ErrorMessage);
        return;
      }
    }
    this.ms.state.ErrorMessage = '';
    // if (this.shipper.trim().length <= 0 && this.consignee.trim().length <= 0 && this.agent.trim().length <= 0) {
    //   this.RecordList = null;
    //   this.page_count = 0;
    //   this.page_rows = 15;
    //   this.page_current = 0;
    //   this.ErrorMessage = "Shipper Or Consignee Or Agent Cannot Be Blank";
    //   return;
    // }

    this.loading = true;
    this.ms.state.pkid = this.gs.getGuid();
    this.SearchData.pkid = this.ms.state.pkid;
    this.SearchData.report_folder = this.gs.globalVariables.report_folder;

    if (this.bCompany) {
      this.SearchData.branch_code = this.ms.state.branch_code;
      this.SearchData.branch_name = this.ms.state.branch_name;
    }
    else {
      this.SearchData.branch_code = this.gs.globalVariables.branch_code;
      this.SearchData.branch_name = this.gs.globalVariables.branch_name;

    }
    this.SearchData.company_code = this.gs.globalVariables.comp_code;

    this.SearchData.year_code = this.gs.globalVariables.year_code;
    this.SearchData.searchstring = this.searchstring.toUpperCase();
    this.SearchData.type = _type;
    this.SearchData.rec_category = this.rec_category;
    this.SearchData.shipper = this.ms.state.shipper;
    this.SearchData.consignee = this.ms.state.consignee;
    this.SearchData.agent = this.ms.state.agent;
    this.SearchData.all = this.ms.state.all;
    this.SearchData.from_date = this.ms.state.from_date;
    this.SearchData.to_date = this.ms.state.to_date;
    this.SearchData.page_count = this.ms.state.page_count;
    this.SearchData.page_current = this.ms.state.page_current;
    this.SearchData.page_rows = this.ms.state.page_rows;
    this.SearchData.page_rowcount = this.ms.state.page_rowcount;
    this.SearchData.hbltype = this.ms.state.hbltype;
    this.SearchData.report_format = this.ms.state.report_format;
    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.state.ErrorMessage = '';
    this.ms.List(this.SearchData)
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
          this.ms.state.RecordList = [];
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  Downloadfile(filename: string, filetype: string, filedisplayname: string) {
    this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
  }
  OnChange(field: string) {
    this.ms.state.RecordList = [];
    this.ms.state.page_count=0;
    if (this.ms.state.report_format == "SBBE-COUNT" || this.ms.state.report_format == "SEABL" || this.ms.state.report_format == "AIRBL") {
      this.ms.state.from_date = this.gs.globalVariables.year_start_date;
      this.ms.state.to_date = this.gs.defaultValues.today;
    } else {
      this.ms.state.from_date = '';
      this.ms.state.to_date = '';
    }

  }
  Close() {
    this.gs.ClosePage('home');
  }

}
