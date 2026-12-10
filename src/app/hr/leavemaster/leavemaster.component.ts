import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Leavem } from '../models/leavem';
import { LeaveMasterService } from '../services/leavemaster.service';
import { SearchTable } from '../../shared/models/searchtable';

@Component({
  selector: 'app-leavemaster',
  templateUrl: './leavemaster.component.html',
  providers: [LeaveMasterService]
})
export class LeaveMasterComponent {
  // Local Variables 
  title = 'LEAVE MASTER DETAILS';

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  /// selectedRowIndex = 0;

  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';

  /// searchstring = '';
  /// levyear = 0;
  levmonth = 0;
  tot_pl = 0;

  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  bDelete = false;
  lock_record: boolean = false;
  bChanged: boolean = false;
  sub: any;
  urlid: string;

  /// ErrorMessage = "";
  /// InfoMessage = "";

  /// mode = '';
  /// pkid = '';

  // Array For Displaying List
  /// RecordList: Leavem[] = [];
  // Single Record for add/edit/view details
  Record: Leavem = new Leavem;
  EMPRECORD: SearchTable = new SearchTable();

  constructor(
    public ms: LeaveMasterService,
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
    /// for both case add/edit -> list page is shown (as per instruction)
    if (this.ms.state.mode == "ADD")
      this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
      this.ActionHandler('EDIT', this.ms.state.pkid);

  }

  InitComponent() {
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      this.bDelete = this.menu_record.rights_delete;
    }
    this.InitLov();
    this.LoadCombo();
    /// this.levyear = +this.gs.globalVariables.year_code;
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

    /// this.List("NEW");
  }


  InitLov() {
    this.EMPRECORD = new SearchTable();
    this.EMPRECORD.controlname = "EMPLOYEE";
    this.EMPRECORD.displaycolumn = "CODE";
    this.EMPRECORD.type = "EMPLOYEE";
    this.EMPRECORD.where = "";
    this.EMPRECORD.id = "";
    this.EMPRECORD.code = "";
    this.EMPRECORD.name = "";
  }
  LovSelected(_Record: SearchTable) {
    if (_Record.controlname == "EMPLOYEE") {
      this.Record.lev_emp_id = _Record.id;
      this.Record.lev_emp_code = _Record.code;
      this.Record.lev_emp_name = _Record.name;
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
      //this.NewRecord();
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

    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      report_folder: this.gs.globalVariables.report_folder,
      levmonth: this.levmonth,
      levyear: this.ms.state.levyear,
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
  //NewRecord() {
  //  this.pkid = this.gs.getGuid();
  //  this.Record = new Leavem();
  //  this.Record.lev_pkid = this.pkid;
  //  this.Record.lev_emp_id = '';
  //  this.Record.lev_emp_code = '';
  //  this.Record.lev_emp_name = '';
  //  this.Record.lev_year = 0;
  //  this.Record.lev_month = 0;
  //  this.Record.lev_sl = 0;
  //  this.Record.lev_cl = 0;
  //  this.Record.lev_pl = 0;
  //  this.Record.lev_others = 0;
  //  this.Record.lev_lp = 0;
  //  this.Record.lev_holidays = 0;
  //  this.Record.lev_days_worked = 0;
  //  this.Record.lev_pl_carry = 0;
  //  this.Record.lev_fin_year = 0;
  //  if (this.gs.defaultValues.today.trim() != "") {
  //    var tempdt = this.gs.defaultValues.today.split('-');
  //    this.Record.lev_year = +tempdt[0];
  //  }

  //  this.InitLov();
  //  this.Record.rec_mode = this.mode;
  //} 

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

  LoadData(_Record: Leavem) {
    this.Record = _Record;
    this.InitLov();
    this.EMPRECORD.id = this.Record.lev_emp_id;
    this.EMPRECORD.code = this.Record.lev_emp_code;
    this.EMPRECORD.name = this.Record.lev_emp_name;
    this.Record.rec_mode = this.ms.state.mode;
    this.FindTotPL();

    this.lock_record = true;
    if (this.Record.lev_edit_code.indexOf("{S}") >= 0)
      this.lock_record = false;
  }

  // Save Data
  Save() {
    if (!this.allvalid())
      return;
    this.FindTotPL();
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
    if (this.Record.lev_year <= 0) {
      bret = false;
      sError = "\n\r | Invalid Year ";
    }

    if (this.Record.lev_year != +this.gs.globalVariables.year_code) {
      bret = false;
      sError += "\n\r | Invalid Year  ";
    }

    if (this.Record.lev_emp_id.trim().length <= 0) {
      bret = false;
      sError += "\n\r | Emplyoee Cannot Be Blank";
    }

    if (this.tot_pl > 60) {
      bret = false;
      sError += "\n\r | Total Privilege Leave should be less than or equal to 60";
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
    var REC = this.ms.state.RecordList.find(rec => rec.lev_pkid == this.Record.lev_pkid);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
    }
    else {
      REC.lev_emp_code = this.Record.lev_emp_code;
      REC.lev_emp_name = this.Record.lev_emp_name;
      REC.lev_year = this.Record.lev_year;
      REC.lev_pl_carry = this.Record.lev_pl_carry;
      REC.lev_pl = this.Record.lev_pl;
      REC.lev_cl = this.Record.lev_cl;
      REC.lev_sl = this.Record.lev_sl;
    }
  }

  OnFocus(field: string) {
    if (field == 'lev_pl' || field == 'lev_pl_carry')
      this.bChanged = false;
  }
  OnChange(field: string) {
    if (field == 'lev_pl' || field == 'lev_pl_carry')
      this.bChanged = true;
  }
  OnBlur(field: string) {
    if (field == 'lev_pl') {
      this.FindTotPL();
    }
    if (field == 'lev_pl_carry') {
      this.FindTotPL();
    }
  }

  Close() {
    this.ActionHandler('LIST', '');
    this.gs.ClosePage('home');
  }



  // Query List Data
  Generate() {
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';

    if (this.ms.state.levyear <= 0) {
      this.ms.state.ErrorMessage += " | Invalid Year";
    } else if (this.ms.state.levyear < 100) {
      this.ms.state.ErrorMessage += " | YEAR FORMAT : - YYYY ";
    }
    if (this.ms.state.levyear != +this.gs.globalVariables.year_code) {
      this.ms.state.ErrorMessage += " | Invalid Financial Year";
    }

    if (this.ms.state.ErrorMessage.length > 0) {
      alert(this.ms.state.ErrorMessage);
      return;
    }

    this.loading = true;
    let SearchData = {
      type: '',
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      levyear: this.ms.state.levyear,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      user_code: this.gs.globalVariables.user_code
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.Generate(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (response.error.length <= 0)
          this.List('NEW');
        else {
          this.ms.state.ErrorMessage = response.error;
          alert(this.ms.state.ErrorMessage);
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }
  FindTotPL() {
    this.tot_pl = this.Record.lev_pl + this.Record.lev_pl_carry;
    this.tot_pl = this.gs.roundNumber(this.tot_pl, 1);
  }

  DeleteRecord(_rec: Leavem) {
    if (!confirm("Do you want to Delete Leave Master of " + _rec.lev_emp_name)) {
      return;
    }
    this.loading = true;
    let SearchData = {
      pkid: _rec.lev_pkid,
      emp_id: _rec.lev_emp_id,
      fin_year: _rec.lev_fin_year,
      comp_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      user_code: this.gs.globalVariables.user_code,
    };
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.DeleteRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.RecordList.splice(this.ms.state.RecordList.findIndex(rec => rec.lev_pkid == _rec.lev_pkid), 1);
        alert("Deleted Successfully");
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }
}
