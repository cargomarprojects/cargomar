
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { SearchTable } from '../../shared/models/searchtable';
import { UsrRights } from '../models/usrrights';
import { UsrRightsService } from '../services/usrrights.service';

@Component({
  selector: 'app-usrrights',
  templateUrl: './usrrights.component.html',
  providers: [UsrRightsService]
})

export class UsrRightsComponent {
  title = 'User Rights Report'
  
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
  /// branch_name: string;
  /// branch_code: string;
   

  bExcel = false;
  disableSave = true;
  bCompany = false;
  loading = false;

  /// currentTab = 'LIST';
  /// searchuser = '';
  /// searchmenu = '';

  SearchData = {
    type: '',
    pkid: '',
    report_folder: '',
    company_code: '',
    branch_code: '',
    branch_name: '',
    searchuser: '' ,
    searchmenu: '' 
  };

  // Array For Displaying List
  /// RecordList: UsrRights[] = [];
  // Single Record for add/edit/view details
  Record: UsrRights = new UsrRights;

  constructor(
    /// private mainService: RepService,
    public ms: UsrRightsService,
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
    this.bExcel = false;
    this.bCompany = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_company)
        this.bCompany = true;
      if (this.menu_record.rights_print)
        this.bExcel = true;
    }
    this.Init();
    this.initLov();
    this.LoadCombo();
  }

  Init() {
     
    /// this.RecordList = null;
    /// this.branch_code = '';
    /// this.branch_name = '';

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

  initLov(caption: string = '') {
  }

  LovSelected(_Record: SearchTable) {
    /// this.branch_code=_Record.code;
    /// this.branch_name=_Record.name;

    if (_Record.controlname == "BR") {
      this.ms.state.branch_code=_Record.code;
      this.ms.state.branch_name=_Record.name;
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
 

  // Query List Data
  List(_type: string) {

    this.ms.state.ErrorMessage = '';
    // if (this.searchstring.trim().length <= 0) {
    //   this.RecordList = null;
    //   this.ErrorMessage = "Container Cannot Be Blank";
    //   return;
    // }

    this.loading = true;
    this.ms.state.pkid = this.gs.getGuid();
    this.SearchData.type = _type;
    this.SearchData.pkid = this.ms.state.pkid;
    this.SearchData.report_folder = this.gs.globalVariables.report_folder;
    this.SearchData.company_code = this.gs.globalVariables.comp_code;
    this.SearchData.branch_code = this.ms.state.branch_code;
    this.SearchData.branch_name = this.ms.state.branch_name;
    this.SearchData.searchuser = this.ms.state.searchuser.toUpperCase();
    this.SearchData.searchmenu = this.ms.state.searchmenu.toUpperCase();

    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.state.ErrorMessage = '';
    this.ms.UserRightsList(this.SearchData)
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
  Close() {
    this.gs.ClosePage('home');
  }

}
