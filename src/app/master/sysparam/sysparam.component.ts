import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Paramvalues } from '../models/param';
import { Paramvalues_vm } from '../models/param';
import { SysParamService } from '../services/sysparam.service';

@Component({
  selector: 'app-sysparam',
  templateUrl: './sysparam.component.html',
  providers: [SysParamService]
})
export class SysParamComponent {
  // Local Variables 
  title = 'System Parameters';

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  /// selectedRowIndex: number = -1;

  param_rate_caption: string = '';

  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';

  /// sortby: boolean = false;

  /// searchstring = '';
  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  sub: any;
  urlid: string;

  id1: string = '';
  id2: string = '';
  id3: string = '';
  id4: string = '';

  email: string = '';


  /// ErrorMessage = "";

  /// mode = '';
  /// pkid = '';

  code_length: number = 10;


  // Array For Displaying List
  /// RecordList: Param[] = [];
  // Single Record for add/edit/view details
  
  Record :  Paramvalues_vm = new Paramvalues_vm;

  RecordDet: Paramvalues[] = [];


  constructor(
    public ms: SysParamService,
    private route: ActivatedRoute,
    private gs: GlobalService
  ) {
    /// this.page_count = 0;
    /// this.page_rows = 10;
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

    if(!this.ms.state.Initialized){
      this.List('NEW');
      this.ms.state.Initialized = true;
    }

    if (this.ms.state.mode == "ADD")
      this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
      this.ActionHandler('LIST', '');
  }


  InitComponent() {

    /// this.currentTab = 'LIST';
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record)
      this.title = this.menu_record.menu_name;
    this.InitColumns();
    /// this.List("NEW");
  }

  InitColumns() {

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

  //function for handling LIST/NEW/EDIT Buttons
  /// ActionHandler(action: string, id: string, _selectedRowIndex: number = -1) {
  ActionHandler(action: string, id: string) {
    this.ms.state.ErrorMessage = '';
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
    }
    else if (action === 'EDIT') {
      /// this.selectedRowIndex = _selectedRowIndex;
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

    return this.disableSave;
  }

  // Query List Data
  List(_type: string) {

    this.loading = true;
    /// this.selectedRowIndex = -1;

    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      sortby : '',
      company_code: this.gs.globalVariables.comp_code,
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount
    };

    SearchData.sortby = "name";
    if (this.ms.state.sortby)
      SearchData.sortby = "code";

    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.state.ErrorMessage = '';
    this.ms.List(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.RecordList = response.list;
        this.ms.state.page_count = response.page_count;
        this.ms.state.page_current = response.page_current;
        this.ms.state.page_rowcount = response.page_rowcount;
      },
      error => {
        this.loading = false;
        this.ms.state.ErrorMessage = this.gs.getError(error);
        alert(this.ms.state.ErrorMessage);
      });
  }

  NewRecord() {
    this.ms.state.pkid = this.gs.getGuid();
    this.RecordDet = [];
  }

  // Load a single Record for VIEW/EDIT
  GetRecord(Id: string) {
    this.loading = true;

    let SearchData = {
      pkid: Id,
    };

    this.ms.state.ErrorMessage = '';
    this.ms.GetRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.RecordDet = response.list;
      },
      error => {
        this.loading = false;
        this.ms.state.ErrorMessage = this.gs.getError(error);
        alert(this.ms.state.ErrorMessage);
      });
  }



  // Save Data
  Save() {
    if (!this.allvalid())
      return;
    this.loading = true;
    this.ms.state.ErrorMessage = '';
   
    this.Record.param_pkid = this.ms.state.pkid;
    this.Record._globalvariables = this.gs.globalVariables;
    this.Record.RecordDet = this.RecordDet;
    this.ms.Save(this.Record)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.ErrorMessage = "Save Complete";
        this.ms.state.mode = 'EDIT';
        this.RefreshList();
        alert(this.ms.state.ErrorMessage);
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
    return bret;
  }
 
  RefreshList() {
  }

  Close() {
    this.ActionHandler('LIST', '');
    this.gs.ClosePage('home');
  }


}
