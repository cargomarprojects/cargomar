import { Component, Input, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Drawback } from '../models/drawback';
import { DrawbackService } from '../services/drawback.service';

@Component({
  selector: 'app-drawback',
  templateUrl: './drawback.component.html',
  providers: [DrawbackService]
})
export class DrawbackComponent {
  // Local Variables 
  title = 'Drawback Details';

  @ViewChild('addressComponent') addressComponent: any;


  mdate: string;

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  /// selectedRowIndex = 0;

  ispercent = false;
  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';

  dbkmode = '';
  /// searchstring = '';
  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  sub: any;
  urlid: string;
  modal: any;

  /// ErrorMessage = "";
  /// InfoMessage = "";

  /// mode = '';
  /// pkid = '';

  // Array For Displaying List
  /// RecordList: Drawback[] = [];
  // Single Record for add/edit/view details
  Record: Drawback = new Drawback;

  constructor(
    private modalService: NgbModal,
    public ms: DrawbackService,
    private route: ActivatedRoute,
    private gs: GlobalService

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
    /// to load add/edit screen when selected
    if (this.ms.state.mode == "ADD")
        this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
        this.ActionHandler('EDIT', this.ms.state.pkid)
  }

  InitComponent() {
    this.dbkmode = 'A';
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record)
      this.title = this.menu_record.menu_name;
    this.LoadCombo();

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


  LoadCombo() {

    //this.loading = true;
    //let SearchData = {
    //  type: 'type',
    //  comp_code: this.gs.globalVariables.comp_code,
    //  branch_code: this.gs.globalVariables.branch_code
    //};

    //this.ErrorMessage = '';
    //this.InfoMessage = '';
    //this.ms.LoadDefault(SearchData)
    //  .subscribe(response => {
    //    this.loading = false;

    //    this.List("NEW");
    //  },
    //  error => {
    //    this.loading = false;
    //    this.ErrorMessage = JSON.parse(error._body).Message;
    //  });

    /// this.List("NEW");
  }


  LovSelected(_Record: any) {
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
    return this.disableSave;
  }

  // Query List Data
  List(_type: string) {

    this.loading = true;

    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code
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
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }


  NewRecord() {

    this.ms.state.pkid = this.gs.getGuid();

    this.Record = new Drawback();
    this.Record.dbk_id = this.ms.state.pkid;
    this.Record.dbk_slno = '';
    this.Record.dbk_name = '';
    this.Record.dbk_unit = '';
    this.Record.dbk_rate_excise = 0;
    this.Record.dbk_rate_custom = 0;
    this.Record.dbk_valuecap = 0;
    this.Record.dbk_state_rt = 0;
    this.Record.dbk_state_valuecap = 0;
    this.Record.dbk_ctl_rt = 0;
    this.Record.dbk_ctl_valuecap = 0;
    this.Record.dbk_is_verified = 'N';
    this.Record.dbk_verified_by = '';
    this.Record.dbk_verified_date = '';
    this.Record.rec_mode = this.ms.state.mode;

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

  LoadData(_Record: Drawback) {
    this.Record = _Record;
    this.Record.rec_mode = this.ms.state.mode;
  }


  // Save Data
  Save() {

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
    if (this.Record.dbk_slno.trim().length <= 0) {
      bret = false;
      sError = " | Drawback Code Cannot Be Blank";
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
    var REC = this.ms.state.RecordList.find(rec => rec.dbk_id == this.Record.dbk_id);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
    }
    else {
      REC.dbk_slno = this.Record.dbk_slno;
      REC.dbk_name = this.Record.dbk_name;
      REC.dbk_unit = this.Record.dbk_unit;
      REC.dbk_rate_excise = this.Record.dbk_rate_excise;
      REC.dbk_rate_custom = this.Record.dbk_rate_custom;
      REC.dbk_valuecap = this.Record.dbk_valuecap;
      REC.dbk_state_rt = this.Record.dbk_state_rt;
      REC.dbk_state_valuecap = this.Record.dbk_state_valuecap;
      REC.dbk_ctl_rt = this.Record.dbk_ctl_rt;
      REC.dbk_ctl_valuecap = this.Record.dbk_ctl_valuecap;
    }
  }


  OnBlur(field: string) {
    if (field == 'dbk_slno') {
      this.Record.dbk_slno = this.Record.dbk_slno.toUpperCase();
    }
    if (field == 'dbk_name') {
      this.Record.dbk_name = this.Record.dbk_name.toUpperCase();
    }
    if (field == 'dbk_unit') {
      this.Record.dbk_unit = this.Record.dbk_unit.toUpperCase();
    }
    if (field == 'dbk_rate_excise') {
      this.Record.dbk_rate_excise = this.gs.roundWeight(this.Record.dbk_rate_excise, "RATE");
    }
    if (field == 'dbk_rate_custom') {
      this.Record.dbk_rate_custom = this.gs.roundWeight(this.Record.dbk_rate_custom, "RATE");
    }
    if (field == 'dbk_valuecap') {
      this.Record.dbk_valuecap = this.gs.roundWeight(this.Record.dbk_valuecap, "RATE");
    }
    if (field == 'dbk_state_rt') {
      this.Record.dbk_state_rt = this.gs.roundWeight(this.Record.dbk_state_rt, "RATE");
    }
    if (field == 'dbk_state_valuecap') {
      this.Record.dbk_state_valuecap = this.gs.roundWeight(this.Record.dbk_state_valuecap, "RATE");
    }
    if (field == 'dbk_ctl_rt') {
      this.Record.dbk_ctl_rt = this.gs.roundWeight(this.Record.dbk_ctl_rt, "RATE");
    }
    if (field == 'dbk_ctl_valuecap') {
      this.Record.dbk_ctl_valuecap = this.gs.roundWeight(this.Record.dbk_ctl_valuecap, "RATE");
    }
  }

  Close() {
    this.ActionHandler('LIST', '');
    this.gs.ClosePage('home');
  }


  SearchRecord(controlname: string) {
    this.ms.state.InfoMessage = '';
    this.loading = true;
    let SearchData = {
      pkid: '',
      parentid: '',
      table: 'DBK-UPDATE-FILE'
    };

    if (controlname == 'DBK-UPDATE-FILE') {
      SearchData.pkid = '';
      SearchData.parentid = '';
      SearchData.table = 'dbk-update-file';
    }

    this.gs.SearchRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (response.serror.length > 0)
        {
          this.ms.state.ErrorMessage = response.serror;
          alert(this.ms.state.ErrorMessage);
        }
        else {
          let strmsg: string = "";
          strmsg = "PROCESS DBK RATES  \n\n FILE NAME : " + response.filename + " \n\n UPLOADED ON : " + response.uploaddate;
          if (confirm(strmsg)) {
            this.ProcessDbkRates();
          }
        }
      },
        error => {
          this.loading = false;
          this.ms.state.InfoMessage = this.gs.getError(error);
        });
  }

  ProcessDbkRates() {
    this.loading = true;
    let SearchData = {
      pkid: '',
      dbkmode: '',
      comp_code: '',
      user_code: '',
      ispercent: 'N',
      root_folder: ''
    };

    SearchData.dbkmode = this.dbkmode;
    SearchData.comp_code = this.gs.globalVariables.comp_code;
    SearchData.user_code = this.gs.globalVariables.user_code;
    SearchData.ispercent = this.ispercent == true ? 'Y' : 'N';
    SearchData.root_folder = this.gs.defaultValues.root_folder;


    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.ProcessDrawbackRates(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.InfoMessage = "Process Complete";
        alert(this.ms.state.InfoMessage);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });

  }
  ShowDocuments(doc: any) {
    this.ms.state.ErrorMessage = '';
    this.open(doc);
  }

  open(content: any) {
    this.modal = this.modalService.open(content);
  }
  
  VerifiedRecord() {

    if (!confirm("Details Verified")) {
      return
    }

    let SearchData = {
      pkid: this.Record.dbk_id,
      branch_code: this.gs.globalVariables.branch_code,
      company_code: this.gs.globalVariables.comp_code,
      user_code: this.gs.globalVariables.user_code
    };

    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.VerifiedRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (response.status == "OK") {
          this.Record.dbk_is_verified = 'Y';
          alert('Successfully Verified');
        }

      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

}
