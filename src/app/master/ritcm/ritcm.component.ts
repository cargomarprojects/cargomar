import { Component, Input, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Ritcm } from '../models/ritcm';
import { RitcmService } from '../services/ritcm.service';
import { SearchTable } from '../../shared/models/searchtable';

@Component({
  selector: 'app-ritcm',
  templateUrl: './ritcm.component.html',
  providers: [RitcmService]
})
export class RitcmComponent {
  // Local Variables 
  title = 'Ritc Details';

  @ViewChild('addressComponent') addressComponent: any;


  mdate: string;

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';

  /// searchstring = '';
  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  sub: any;
  urlid: string;

  bPrint = false;
  /// ErrorMessage = "";
  /// InfoMessage = "";

  /// usedcodeonly: boolean = false;
  /// report_format: string = "DEFAULT";
  /// mode = '';
  /// pkid = '';

  // Array For Displaying List
  /// RecordList: Ritcm[] = [];
  // Single Record for add/edit/view details
  Record: Ritcm = new Ritcm;

  constructor(
    public ms: RitcmService,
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
    /// to load add/edit screen when selected
    if (this.ms.state.mode == "ADD")
        this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
        this.ActionHandler('EDIT', this.ms.state.pkid)
  }

  InitComponent() {
    this.bPrint = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_print)
        this.bPrint = true;
    }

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
      this.NewRecord();
      this.ms.state.mode = 'ADD';
      this.ResetControls();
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

    if (_type == 'UPDATE-PROC') {
      if (!confirm("Do you want to update ?")) {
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
      report_folder: this.gs.globalVariables.report_folder,
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount,
      report_format: this.ms.state.report_format,
      usedcodeonly: this.ms.state.usedcodeonly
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
        else if (_type == 'UPDATE-PROC') {
          alert("Updated Successfully");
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

    let _rec: Ritcm = this.Record;

    this.ms.state.pkid = this.gs.getGuid();
    this.Record = new Ritcm();
    this.Record.ritc_pkid = this.ms.state.pkid;
    this.Record.ritc_code = '';
    this.Record.ritc_name = '';
    this.Record.ritc_unit = '';
    this.Record.ritc_rate = 0;
    this.Record.ritc_cap = 0;
    this.Record.ritc_notify_date = '';
    this.Record.ritc_is_rodtep = '';
    this.Record.ritc_is_verified = 'N';
    this.Record.ritc_verified_by = '';
    this.Record.ritc_verified_date = '';

    if (this.ms.state.mode == 'EDIT') {
      this.Record.ritc_name = _rec.ritc_name;
      this.Record.ritc_unit = _rec.ritc_unit;
      this.Record.ritc_rate = _rec.ritc_rate;
      this.Record.ritc_cap = _rec.ritc_cap;
    }
    this.Record.rec_locked = false;
    this.Record.ritc_info_code = false;
    this.Record.ritc_is_fr = false;
    this.ms.state.mode = 'ADD';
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

  LoadData(_Record: Ritcm) {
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
    if (this.Record.ritc_code.trim().length <= 0) {
      bret = false;
      sError = " | Ritc Code Cannot Be Blank";
    }
    if (this.Record.ritc_code.trim().length > 8) {
      bret = false;
      sError += "\n\r Invalid Ritc Code";
    }
    if (this.Record.ritc_name.trim().length <= 0) {
      bret = false;
      sError = " | Ritc name Cannot Be Blank";
    }
    if (this.Record.ritc_name.trim().length > 250) {
      bret = false;
      sError = "\n\r  Invalid Ritc name";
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
    var REC = this.ms.state.RecordList.find(rec => rec.ritc_pkid == this.Record.ritc_pkid);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
    }
    else {
      REC.ritc_code = this.Record.ritc_code;
      REC.ritc_name = this.Record.ritc_name;
      REC.ritc_unit = this.Record.ritc_unit;
    }
  }


  OnBlur(field: string) {
    if (field == 'ritc_code') {

      this.Record.ritc_code = this.GetSpaceTrim(this.Record.ritc_code.trim()).newstr.toUpperCase();

    }
    if (field == 'ritc_name') {
      this.Record.ritc_name = this.Record.ritc_name.toUpperCase();
    }
    if (field == 'ritc_unit') {
      this.Record.ritc_unit = this.Record.ritc_unit.toUpperCase();
    }
    if (field == 'ritc_rate') {
      this.Record.ritc_rate = this.gs.roundNumber(this.Record.ritc_rate, 2);
    }
    if (field == 'ritc_cap') {
      this.Record.ritc_cap = this.gs.roundNumber(this.Record.ritc_cap, 2);
    }
    if (field == 'ritc_notify_date') {
      this.Record.ritc_notify_date = this.Record.ritc_notify_date.toUpperCase();
    }
  }
  GetSpaceTrim(str: string) {
    let num: number;
    let strTrim = {
      newstr: ''
    };
    if (str.trim() != "") {
      var temparr = str.split(' ');
      for (num = 0; num < temparr.length; num++) {
        strTrim.newstr = strTrim.newstr.concat(temparr[num]);
      }
    }
    return strTrim;
  }

  Close() {
    this.ActionHandler('LIST', '');
    this.gs.ClosePage('home');
  }

  ProcessData(_type: string) {

    if (!confirm("UPDATE RATES " + _type)) {
      return
    }

    let SearchData = {
      type: _type,
      branch_code: this.gs.globalVariables.branch_code,
      company_code: this.gs.globalVariables.comp_code,
      user_code: this.gs.globalVariables.user_code
    };

    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.ProcessData(SearchData)
      .subscribe(response => {
        this.loading = false;
        alert('Save Complete');
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  VerifiedRecord() {

    if (!confirm("Details Verified")) {
      return
    }

    let SearchData = {
      pkid: this.Record.ritc_pkid,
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
          this.Record.ritc_is_verified = 'Y';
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
