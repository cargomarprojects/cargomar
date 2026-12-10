import { Component, Input, Output, OnInit, OnDestroy, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Bonusm } from '../models/bonusm';
import { BonusService } from '../services/bonus.service';
import { SearchTable } from '../../shared/models/searchtable';
import { AutoCompleteMultiComponent } from '../../shared/autocompletemulti/autocompletemulti.component';

@Component({
  selector: 'app-bonus',
  templateUrl: './bonus.component.html',
  providers: [BonusService]
})
export class BonusComponent {
  // Local Variables 
  title = 'Bonus';

  @Input() menuid: string = '';
  @Input() type: string = '';
  @ViewChild('BrLov') private BrLovMulti: AutoCompleteMultiComponent;
  InitCompleted: boolean = false;
  menu_record: any;

  /// selectedRowIndex = 0;

  lock_record: boolean = false;
  /// bRelived = false;
  bPrint: boolean = false;
  bAdmin: boolean = false;
  bDelete: boolean = false;
  chkallselected: boolean = false;
  selectdeselect: boolean = false;
  bChanged: boolean;
  disableSave = true;
  loading = false;
  /// allbranch: boolean = false;
  /// currentTab = 'LIST';
  modal: any;
  /// searchstring = '';
  /// displaydata = this.gs.globalVariables.branch_code;
  /// branch_code: string = '';

  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  sub: any;
  urlid: string;

  jvdesc = '';
  jvno = 0;
  jvno_ho = 0;

  porttype = 'PORT';
  /// ErrorMessage = "";
  /// InfoMessage = "";

  SalDetails: any[] = [];
  /// mode = '';
  /// pkid = '';
  // Array For Displaying List
  /// RecordList: Bonusm[] = [];
  RecordList2: Bonusm[] = [];
  // Single Record for add/edit/view details
  Record: Bonusm = new Bonusm;

  constructor(
    private modalService: NgbModal,
    public ms: BonusService,
    private route: ActivatedRoute,
    public gs: GlobalService
  ) {
    // this.page_count = 0;
    // this.page_rows = 30;
    // this.page_current = 0;
    this.jvno = 0;
    this.jvno_ho = 0;
    this.jvdesc = '';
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
    //new change start
    this.ms.init(this.menuid, this.type);

    if (this.ms.state.mode == "ADD")
      this.ActionHandler('LIST', '');
    else if (this.ms.state.mode == "EDIT")
      this.ActionHandler('EDIT', this.ms.state.pkid)

    if(!this.ms.state.Initialized){
      this.List('NEW');
      this.ms.state.Initialized = true;
    }
    //new change end
  }

  InitComponent() {
    /// this.branch_code = this.gs.globalVariables.branch_code;
    /// this.displaydata = this.branch_code;
    this.bPrint = false;
    this.bAdmin = false;
    this.bDelete = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_admin)
        this.bAdmin = true;
      // if (this.menu_record.rights_company)
      //   this.bCompany = true;
      if (this.menu_record.rights_print)
        this.bPrint = true;
      this.bDelete = this.menu_record.rights_delete;
    }
    this.InitLov();
    /// this.List("NEW");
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

  }

  LovSelected(_Record: SearchTable) {
    if (_Record.controlname == "BRANCH") {
      this.ms.state.branch_code = _Record.code;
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
      //this.currentTab = 'DETAILS';
      //this.mode = 'ADD';
      //this.ResetControls();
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
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';

    if (!this.gs.isBlank(this.BrLovMulti))
      this.BrLovMulti.Close();

    if (this.ms.state.branch_code.trim().length <= 0) {
      this.ms.state.ErrorMessage = "Branch Code Cannot Be Blank";
      alert(this.ms.state.ErrorMessage);
      return;
    }

    if (_type == 'CSV')
      if (!confirm("Confirm all the staff need to be included before proceed payment.")) {
        return;
      }

    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      company_code: this.gs.globalVariables.comp_code,
      company_name: this.gs.globalVariables.comp_name,
      branch_code: this.ms.state.branch_code,
      year_code: this.gs.globalVariables.year_code,
      year_start_date: this.gs.globalVariables.year_start_date,
      year_end_date: this.gs.globalVariables.year_end_date,
      report_folder: this.gs.globalVariables.report_folder,
      folderid: this.gs.getGuid(),
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount,
      brelived: this.ms.state.bRelived,
      allbranch: this.ms.state.allbranch,
      login_branch_code: this.gs.globalVariables.branch_code
    };

    this.ms.state.selectedRowIndex = 0;
    this.restoreRowPosition();
    this.ms.List(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == 'EXCEL' || _type == 'CSV' || _type == 'SUMMARY') {
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
          if (!this.gs.isBlank(response.filename2))
            this.Downloadfile(response.filename2, response.filetype2, response.filedisplayname2);
          if (!this.gs.isBlank(response.filename3))
            this.Downloadfile(response.filename3, response.filetype3, response.filedisplayname3);
        }
        else {
          this.ms.state.RecordList = response.list;
          this.ms.state.page_count = response.page_count;
          this.ms.state.page_current = response.page_current;
          this.ms.state.page_rowcount = response.page_rowcount;
          /// to save selected branches list to sevice(displaydata)
          this.ms.state.displaydata = this.ms.state.branch_code;
          this.chkallselected = false;
          this.selectdeselect = false;

          this.jvno = response.jvno;
          this.jvno_ho = response.jvno_ho;

          this.jvdesc = "";
          if (response.jvno > 0)
            this.jvdesc = response.jvno.toString();
          if (response.jvno_ho > 0)
            this.jvdesc += "-" + response.jvno_ho.toString();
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

  // Load a single Record for VIEW/EDIT
  GetRecord(Id: string) {
    this.loading = true;
    let SearchData = {
      pkid: Id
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

  LoadData(_Record: Bonusm) {
    this.Record = _Record;
    this.InitLov();
    this.Record.rec_mode = this.ms.state.mode;
    this.lock_record = true;
    if (this.Record.bon_edit_code.indexOf("{S}") >= 0)
      this.lock_record = false;
  }

  // Save Data
  Save(_type: string = "") {
    this.FindNetAmt();
    if (!this.allvalid())
      return;
    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.Record.bon_save_type = _type;
    this.Record._globalvariables = this.gs.globalVariables;
    this.ms.Save(this.Record)
      .subscribe(response => {
        this.loading = false;
        if (_type == "UPDATE-ALL") {
          alert('Save Complete');
          for (let rec of this.ms.state.RecordList) {
            rec.bon_paid_date = this.gs.ConvertDate2DisplayFormat(this.Record.bon_paid_date);
          }
        } else {
          this.ms.state.InfoMessage = "Save Complete";
          this.ms.state.mode = 'EDIT';
          this.Record.rec_mode = this.ms.state.mode;
          alert(this.ms.state.InfoMessage);
          this.RefreshList();
        }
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
    //if (this.Record.job_date.trim().length <= 0) {
    //  bret = false;
    //  sError = " | Job Date Cannot Be Blank";
    //}

    //if (this.Record.sal_code.trim().length <= 0) {
    //  bret = false;
    //  sError += "\n\r | Code Cannot Be Blank";
    //}

    //if (this.Record.sal_desc.trim().length <= 0) {
    //  bret = false;
    //  sError += "\n\r | Description Cannot Be Blank";
    //}

    //if (this.Record.sal_head_order <= 0) {
    //  bret = false;
    //  sError += "\n\r | Invalid  order ";
    //}


    //if (bret === false)
    //  this.ms.state.ErrorMessage = sError;
    if (bret) {
    }
    return bret;
  }

  RefreshList() {
    if (this.ms.state.RecordList == null)
      return;
    var REC = this.ms.state.RecordList.find(rec => rec.bon_pkid == this.Record.bon_pkid);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
    }
    else {
      REC.bon_emp_code = this.Record.bon_emp_code;
      REC.bon_emp_name = this.Record.bon_emp_name;
      REC.bon_days_worked = this.Record.bon_days_worked;
      REC.bon_gross_wages = this.Record.bon_gross_wages;
      REC.bon_gross_bonus = this.Record.bon_gross_bonus;
      REC.bon_puja_deduct = this.Record.bon_puja_deduct;
      REC.bon_interim_deduct = this.Record.bon_interim_deduct;
      REC.bon_tax_deduct = this.Record.bon_tax_deduct;
      REC.bon_other_deduct = this.Record.bon_other_deduct;
      REC.bon_tot_deduct = this.Record.bon_tot_deduct;
      REC.bon_net_amount = this.Record.bon_net_amount;
      REC.bon_actual_paid = this.Record.bon_actual_paid;
      REC.bon_paid_date = this.Record.bon_paid_date;
      REC.bon_remarks = this.Record.bon_remarks;
    }
  }


  OnBlur(field: string) {
    if (field == 'bon_gross_wages') {
      this.Record.bon_gross_wages = this.gs.roundNumber(this.Record.bon_gross_wages, 2);
      //this.FindNetAmt();
    }
    if (field == 'bon_gross_bonus') {
      this.Record.bon_gross_bonus = this.gs.roundNumber(this.Record.bon_gross_bonus, 2);
      this.FindNetAmt();
    }

    if (field == 'bon_puja_deduct') {
      this.Record.bon_puja_deduct = this.gs.roundNumber(this.Record.bon_puja_deduct, 2);
      this.FindNetAmt();
    }

    if (field == 'bon_interim_deduct') {
      this.Record.bon_interim_deduct = this.gs.roundNumber(this.Record.bon_interim_deduct, 2);
      this.FindNetAmt();
    }

    if (field == 'bon_tax_deduct') {
      this.Record.bon_tax_deduct = this.gs.roundNumber(this.Record.bon_tax_deduct, 2);
      this.FindNetAmt();
    }

    if (field == 'bon_other_deduct') {
      this.Record.bon_other_deduct = this.gs.roundNumber(this.Record.bon_other_deduct, 2);
      this.FindNetAmt();
    }

    if (field == 'bon_tot_deduct') {
      this.Record.bon_tot_deduct = this.gs.roundNumber(this.Record.bon_tot_deduct, 2);
      //this.FindNetAmt();
    }

    if (field == 'bon_net_amount') {
      this.Record.bon_net_amount = this.gs.roundNumber(this.Record.bon_net_amount, 2);
      // this.FindNetAmt();
    }

    if (field == 'bon_actual_paid') {
      this.Record.bon_actual_paid = this.gs.roundNumber(this.Record.bon_actual_paid, 2);
      // this.FindNetAmt();
    }

    if (field == 'bon_remarks') {
      this.Record.bon_remarks = this.Record.bon_remarks.toUpperCase();
    }
  }

  Close() {
    this.ActionHandler('LIST', '');
    this.gs.ClosePage('home');
  }

  GetBrAddress(straddress: string) {
    let AddressSplit = {
      addressbrno: '',
      address: ''
    };
    if (straddress.trim() != "") {
      var temparr = straddress.split(' ');
      AddressSplit.addressbrno = temparr[0];
      AddressSplit.address = straddress.substr(AddressSplit.addressbrno.length).trim();
    }
    return AddressSplit;
  }

  FindNetAmt() {
    let nBonusAmt: number = 0;
    let nDeductAmt: number = 0;

    nBonusAmt = this.Record.bon_gross_bonus;

    nDeductAmt = this.Record.bon_puja_deduct;
    nDeductAmt += this.Record.bon_interim_deduct;
    nDeductAmt += this.Record.bon_tax_deduct;
    nDeductAmt += this.Record.bon_other_deduct;

    this.Record.bon_tot_deduct = this.gs.roundNumber(nDeductAmt, 0);
    this.Record.bon_net_amount = nBonusAmt - this.Record.bon_tot_deduct;
    this.Record.bon_net_amount = this.gs.roundNumber(this.Record.bon_net_amount, 0);
  }
  Generate(_type: string, generatemodal: any) {
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    if (_type == 'SAVE') {
      if (this.RecordList2.length <= 0) {
        alert("No Records Found");
        return;
      }
    }

    let BonEmpids: string = "";//Main List
    for (let rec of this.RecordList2) {
      if (rec.bon_selected) {
        if (BonEmpids != "")
          BonEmpids += ",";
        BonEmpids += rec.bon_emp_id;
      }
    }

    if (_type == 'SAVE') {
      if (BonEmpids.length <= 0) {
        alert("No Records Selected");
        return;
      }
    }

    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      user_code: this.gs.globalVariables.user_code,
      bonempids: BonEmpids
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.Generate(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_type == "LIST") {
          this.RecordList2 = response.list;//Modal List
          this.open(generatemodal);
        } else {
          this.modal.close();
          this.List('NEW');
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  open(content: any) {
    this.modal = this.modalService.open(content);
  }
  Close2() {
    this.modal.close();
  }
  SelectDeselect() {
    this.selectdeselect = !this.selectdeselect;
    for (let rec of this.RecordList2) {
      rec.bon_selected = this.selectdeselect;
    }
  }

  RemoveBonus(_bon_pkid: string, _empnam: string) {
    if (!confirm("Do you want to Delete Bonus of " + _empnam)) {
      return;
    }

    this.loading = true;
    let SearchData = {
      rowtype: this.type,
      type: '',
      pkid: _bon_pkid,
      comp_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      user_code: this.gs.globalVariables.user_code,
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.DeleteRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.RecordList.splice(this.ms.state.RecordList.findIndex(rec => rec.bon_pkid == _bon_pkid), 1);
        alert("Removed Successfully");
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  PostJV() {
    let Msg: string = "";
    Msg = "Generate JV";

    if (this.jvno > 0)
      Msg = "Re-Generate JV";


    if (!confirm(Msg)) {
      return;
    }

    this.loading = true;

    let SearchData = {
      pkid: this.ms.state.pkid,
      user_pkid: this.gs.globalVariables.user_pkid,
      user_code: this.gs.globalVariables.user_code,
      user_name: this.gs.globalVariables.user_name,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      year_prefix: this.gs.globalVariables.year_prefix,
      year_start_date: this.gs.globalVariables.year_start_date,
      year_end_date: this.gs.globalVariables.year_end_date,
      report_folder: this.gs.globalVariables.report_folder
    };

    this.ms.state.ErrorMessage = '';
    this.ms.PostBonusJV(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.jvno = response.jvno;
        this.jvno_ho = response.jvno_ho;
        this.jvdesc = "";
        if (response.jvno > 0)
          this.jvdesc = response.jvno.toString();
        if (response.jvno_ho > 0)
          this.jvdesc += "-" + response.jvno_ho;

        alert('JV Generated : ' + response.msg);
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }


}
