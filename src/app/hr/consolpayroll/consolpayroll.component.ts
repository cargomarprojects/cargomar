import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Salarym } from '../models/salarym';
import { SalDet } from '../models/salarym';
import { SearchTable } from '../../shared/models/searchtable';
import { ConsolPayrollService } from '../services/consolpayroll.service';


@Component({
  selector: 'app-consolpayroll',
  templateUrl: './consolpayroll.component.html',
  providers: [ConsolPayrollService]
})
export class ConsolPayrollComponent {
  // Local Variables 
  title = 'Consol Payroll';

  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  bPrint: boolean = false;
  bAdmin: boolean = false;
  bRemove: boolean = false;
  bChanged: boolean;
  disableSave = true;
  loading = false;
  /// currentTab = 'LIST';
  /// selectedRowIndex = 0;
  /// searchstring = '';

  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  modal: any;
  sub: any;
  urlid: string;

  /// branch_code: string;
  bCompany = false;
  /// salyear = 0;
  /// salmonth = 0;
  bSalarySheet = false;
  bBranchSummary = false;
  bSalesIncentive = false;
  bDetails = false;

  /// fromdate: string = '';
  /// todate: string = '';

  /// reporttype = "FORMAT1";
  /// empstatus = "BOTH";
  /// ErrorMessage = "";
  /// InfoMessage = "";
  /// empregion = "ALL";
  /// prtype = "PAY ROLL";

  /// mode = '';
  /// pkid = '';
  /// BRRECORD: SearchTable = new SearchTable();
  // Array For Displaying List
  /// RecordList: Salarym[] = [];

  // Single Record for add/edit/view details
  Record: Salarym = new Salarym;
  /// Recorddet: SalDet = new SalDet;

  constructor(
    private modalService: NgbModal,
    public ms: ConsolPayrollService,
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
  }

  InitComponent() {
    /// this.fromdate = this.gs.defaultValues.today;
    /// this.todate = this.gs.defaultValues.today;
    /// this.branch_code = this.gs.globalVariables.branch_code;
    /// this.reporttype = 'FORMAT1';
    /// this.empstatus = 'BOTH';
    /// this.empregion = 'ALL';
    /// this.prtype = 'PAY ROLL'
    this.bRemove = true;
    this.bPrint = false;
    this.bAdmin = false;
    this.bCompany = false;
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      if (this.menu_record.rights_admin)
        this.bAdmin = true;
      if (this.menu_record.rights_company)
        this.bCompany = true;
      if (this.menu_record.rights_print)
        this.bPrint = true;
    }
    this.InitLov();
    /// if (this.gs.defaultValues.today.trim() != "") {
    ///   var tempdt = this.gs.defaultValues.today.split('-');
    ///   this.salyear = +tempdt[0];
    ///   this.salmonth = +tempdt[1];
    /// }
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
    }
  }
  // Query List Data
  List(_type: string) {
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    if (this.ms.state.prtype === 'PAY ROLL') {
      if (this.ms.state.salyear <= 0) {
        this.ms.state.ErrorMessage += " | Invalid Year";
      } else if (this.ms.state.salyear < 100) {
        this.ms.state.ErrorMessage += " | YEAR FORMAT : - YYYY ";
      }
      if (this.ms.state.salmonth <= 0 || this.ms.state.salmonth > 12) {
        this.ms.state.ErrorMessage += " | Invalid Month";
      }
    }

    if (this.bSalarySheet && this.bBranchSummary) {
      this.ms.state.ErrorMessage += " | Please select either Salary Sheet or Branch Summary and Continue.....";
    }

    if (this.bSalarySheet && this.ms.state.prtype != 'PAY ROLL') {
      this.ms.state.ErrorMessage += " | To print Salary Sheet Please select type as Month Wise and Continue.....";
    }

    if (this.bBranchSummary && this.ms.state.prtype != 'PAY ROLL') {
      this.ms.state.ErrorMessage += " | To print Branch Summary Please select type as Month Wise and Continue.....";
    }

    if (this.bSalesIncentive && this.ms.state.prtype != 'CONSOL PAY ROLL') {
      this.ms.state.ErrorMessage += " | To print Sales Incentive Please select type as Period Wise and Continue.....";
    }
    if (this.ms.state.ErrorMessage.length > 0) {
      alert(this.ms.state.ErrorMessage);
      return;
    }

    this.loading = true;
    let SearchData = {
      type: _type,
      rowtype: this.type,
      searchstring: this.ms.state.searchstring.toUpperCase(),
      salmonth: this.ms.state.salmonth,
      salyear: this.ms.state.salyear,
      reporttype: this.ms.state.reporttype,
      empstatus: this.ms.state.empstatus,
      empregion: this.ms.state.empregion,
      prtype: this.ms.state.prtype,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code,
      report_folder: this.gs.globalVariables.report_folder,
      branch_region: this.gs.defaultValues.pf_br_region,
      folderid: this.gs.getGuid(),
      page_count: this.ms.state.page_count,
      page_current: this.ms.state.page_current,
      page_rows: this.ms.state.page_rows,
      page_rowcount: this.ms.state.page_rowcount,
      bsalarysheet: this.bSalarySheet,
      bbranchsummary: this.bBranchSummary,
      fromdate: this.ms.state.fromdate,
      todate: this.ms.state.todate,
      bsalesincentive: this.bSalesIncentive,
      bdetails: this.bDetails
    };

    if (this.bCompany) {
      SearchData.branch_code = this.ms.state.branch_code;
    }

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
          this.ms.state.Recorddet = response.record;
          this.ms.state.RecordList = response.list;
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
    // if (this.Record.job_date.trim().length <= 0) {
    //  bret = false;
    //  sError = " | Job Date Cannot Be Blank";
    // }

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
    //  this.ErrorMessage = sError;

    return bret;
  }

  OnBlur(field: string) {
    // if (field == 'sal_pf_limit') {
    //   this.Record.sal_pf_limit = this.gs.roundNumber(this.Record.sal_pf_limit, 2);
    //   this.FindNetAmt();
    // }
    // if (field == 'sal_is_esi') {
    //   this.FindNetAmt();
    // }
    if (field == 'searchstring') {
      this.ms.state.searchstring = this.ms.state.searchstring.toUpperCase();
    }
  }
  OnChange(field: string) {
    this.bSalarySheet = false;
    this.bBranchSummary = false;
    this.bSalesIncentive = false;
    this.bDetails = false;
    /// this.ms.state.RecordList = null;
    this.ms.state.RecordList = [];
    this.ms.state.searchstring = '';
  }

  Close() {
    this.gs.ClosePage('home');
  }
  Downloadfile(filename: string, filetype: string, filedisplayname: string) {
    this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
  }
}
