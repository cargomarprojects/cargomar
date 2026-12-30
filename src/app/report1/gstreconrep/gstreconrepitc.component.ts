import { Component, Input, Output, OnInit, OnDestroy, EventEmitter, ViewChild } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { SearchTable } from '../../shared/models/searchtable';
import { Gstr2bDownload } from '../models/gstr2bdownload';
import { GstReconRepService } from '../services/gstreconrep.service';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-gstreconrepitc',
  templateUrl: './gstreconrepitc.component.html'
})

export class GstReconRepItcComponent {
  title = 'GST Reconcile Report'

  @Input() menuid: string = '';
  @Input() type: string = '';
  @Input() bPrint: boolean = false;
  @Input() bDocs: boolean = false;
  @Input() bAdmin: boolean = false;
  @Input() bSave: boolean = false;
  @Input() bCompany: boolean = false;
  @Input() bAmendment: boolean = false;
  @Input() bLock: boolean = false;
   

  InitCompleted: boolean = false;
  menu_record: any;
  sub: any;
  urlid: string;

  ErrorMessage = "";
  mode = '';
  pkid = '';
  modal: any;
  selectedRowIndex = 0;

  gstin_supplier: string = "";
  period_id: string = "";
  doc_gst_pkid: string = "";
  doc_upload_desc: string = "";
  //period: string = "";
  // claim_period: string = "";

  MonList: any[] = [];

  // searchstring = '';
  // reconcile_state_name: string = "KERALA";
  // reconcile_state_code: string = "32";
  // round_off: number = 5;
  // chk_notclaimed: boolean = true;
  // claim_status: string = 'ITC AVAILED';


  disableSave = true;
  loading = false;
  currentTab = 'LIST';
  chkallselected: boolean = false;
  selectdeselect: boolean = false;

  SearchData = {
    category: '',
    type: '',
    pkid: '',
    report_folder: '',
    company_code: '',
    branch_code: '',
    year_code: '',
    searchstring: '',
    from_date: '',
    to_date: '',
    format_type: '',
    user_code: '',
    state_name: '',
    state_code: '',
    round_off: 5,
    recon_year: 0,
    recon_month: 0,
    chk_notclaimed: true,
    hide_ho_entries: this.gs.globalVariables.hide_ho_entries,
    bamendment: this.bAmendment
  };

  // Array For Displaying List
  // RecordListItc: Gstr2bDownload[] = [];
  //  Single Record for add/edit/view details
  Record: Gstr2bDownload = new Gstr2bDownload;

  constructor(
    private modalService: NgbModal,
    public mainService: GstReconRepService,
    private route: ActivatedRoute,
    public gs: GlobalService
  ) {


  }

  // Init Will be called After executing Constructor
  ngOnInit() {
    this.Init();
  }


  Init() {
    this.mainService.init(this.menuid);
    this.MonList = [{ "id": "01", "name": "JANUARY" }, { "id": "02", "name": "FEBRUARY" }, { "id": "03", "name": "MARCH" }
      , { "id": "04", "name": "APRIL" }, { "id": "05", "name": "MAY" }, { "id": "06", "name": "JUNE" }
      , { "id": "07", "name": "JULY" }, { "id": "08", "name": "AUGUST" }, { "id": "09", "name": "SEPTEMBER" }
      , { "id": "10", "name": "OCTOBER" }, { "id": "11", "name": "NOVEMBER" }, { "id": "12", "name": "DECEMBER" }];

  }

  // // Destroy Will be called when this component is closed
  ngOnDestroy() {

  }

  initLov(caption: string = '') {

  }

  LovSelected(_Record: SearchTable) {
    if (_Record.controlname == "STATE") {
      this.mainService.state.gst_recon_itc_state_code = _Record.code;
      this.mainService.state.gst_recon_itc_state_name = _Record.name;
    }
  }
  LoadCombo() {

    // this.loading = true;
    // let SearchData = {
    //   comp_code: this.gs.globalVariables.comp_code,
    //   branch_code: this.gs.globalVariables.branch_code
    // };
    // SearchData.comp_code = this.gs.globalVariables.comp_code;
    // SearchData.branch_code = this.gs.globalVariables.branch_code;
    // this.ErrorMessage = '';
    // this.mainService.LoadDefault(SearchData)
    //   .subscribe(response => {
    //     this.loading = false;
    //     // this.BranchList = response.branchlist;
    //   },
    //     error => {
    //       this.loading = false;
    //       this.ErrorMessage = this.gs.getError(error);
    //     });

  }

  LockState() {

    if (this.gs.isBlank(this.mainService.state.gst_recon_itc_state_code)) {
      alert("State Cannot be Blank");
      return;
    }

    if (this.gs.isBlank(this.mainService.state.gst_recon_itc_month) || this.gs.isBlank(this.mainService.state.gst_recon_itc_year)) {
      alert("Period Cannot be Blank");
      return;
    }

    if (!confirm("LOCK STATE " + this.mainService.state.gst_recon_itc_state_name + " FOR " + this.mainService.state.gst_recon_itc_month + "/" + this.mainService.state.gst_recon_itc_year + " ?")) {
      return;
    }

    this.loading = true;
    let SearchData = {
      comp_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      period: '',
      state_code: ''
    };
    SearchData.comp_code = this.gs.globalVariables.comp_code;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.period = this.mainService.state.gst_recon_itc_year + this.mainService.state.gst_recon_itc_month;
    SearchData.state_code = this.mainService.state.gst_recon_itc_state_code;
    this.ErrorMessage = '';
    this.mainService.LockState(SearchData)
      .subscribe(response => {
        this.loading = false;
        alert(response.retmsg)
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage)
        });

  }
  // // Query List Data
  List(_type: string) {
    if (this.gs.isBlank(this.mainService.state.gst_recon_itc_state_name)) {
      alert("State Cannot be Blank");
      return;
    }
    if (+this.mainService.state.gst_recon_itc_year <= 0) {
      alert("Invalid Year");
      return;
    } else if (+this.mainService.state.gst_recon_itc_year < 100) {
      alert("YEAR FORMAT : - YYYY ");
      return;
    }
    if (+this.mainService.state.gst_recon_itc_month <= 0 || +this.mainService.state.gst_recon_itc_month > 12) {
      alert("Invalid Month");
      return;
    }

    this.mainService.state.gst_recon_itc_list_state_code = this.mainService.state.gst_recon_itc_state_code;
    this.mainService.state.gst_recon_itc_list_state_name = this.mainService.state.gst_recon_itc_state_name;
    this.mainService.state.gst_recon_itc_list_year = this.mainService.state.gst_recon_itc_year;
    this.mainService.state.gst_recon_itc_list_month = this.mainService.state.gst_recon_itc_month;
    this.mainService.state.gst_recon_itc_list_period = this.mainService.state.gst_recon_itc_list_year + this.mainService.state.gst_recon_itc_list_month;

    this.loading = true;
    this.pkid = this.gs.getGuid();
    this.SearchData.pkid = this.pkid;
    this.SearchData.category = this.type;
    this.SearchData.report_folder = this.gs.globalVariables.report_folder;
    this.SearchData.company_code = this.gs.globalVariables.comp_code;
    this.SearchData.branch_code = this.gs.globalVariables.branch_code;
    this.SearchData.year_code = this.gs.globalVariables.year_code;
    this.SearchData.searchstring = this.mainService.state.gst_recon_itc_searchstring.toUpperCase();
    this.SearchData.type = _type;
    this.SearchData.format_type = this.mainService.state.gst_recon_itc_status;
    this.SearchData.user_code = this.gs.globalVariables.user_code;
    this.SearchData.state_code = this.mainService.state.gst_recon_itc_list_state_code;
    this.SearchData.state_name = this.mainService.state.gst_recon_itc_list_state_name;
    this.SearchData.recon_year = +this.mainService.state.gst_recon_itc_list_year;
    this.SearchData.recon_month = +this.mainService.state.gst_recon_itc_list_month;
    this.SearchData.chk_notclaimed = this.mainService.state.gst_recon_itc_chk_notclaimed;
    this.SearchData.bamendment = this.bAmendment;
    this.ErrorMessage = '';
    this.mainService.ItcList(this.SearchData)
      .subscribe(response => {
        this.loading = false;
        this.chkallselected = false;
        this.selectdeselect = false;
        this.initTot();
        this.mainService.state.gst_recon_itc_claim_period = response.claimperiod;
        this.mainService.state.gst_recon_itc_imspending_tot = response.imspendingtot;
        this.mainService.state.gst_recon_itc_crnpending_tot = response.crnpendingtot;
        if (_type == 'EXCEL') {
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
        }
        else {
          this.mainService.state.RecordListItc = response.list;
        }
      },
        error => {
          this.loading = false;
          this.initTot();
          this.mainService.state.RecordListItc = null;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  Downloadfile(filename: string, filetype: string, filedisplayname: string) {
    this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
  }

  OnChange(field: string) {
    if (field == 'rec_selected') {
      this.findTotGst();
    } else {
      this.mainService.state.RecordListItc = null;
      this.initTot();
    }
  }
  initTot() {
    this.mainService.state.gst_recon_itc_imspending_tot = 0;
    this.mainService.state.gst_recon_itc_crnpending_tot = 0;
    this.mainService.state.gst_recon_itc_igst_tot = 0;
    this.mainService.state.gst_recon_itc_cgst_tot = 0;
    this.mainService.state.gst_recon_itc_sgst_tot = 0;
  }
  Close() {
    this.gs.ClosePage('home');
  }

  OnBlur(field: string) {
    if (field == "searchstring")
      this.mainService.state.gst_recon_itc_searchstring = this.mainService.state.gst_recon_itc_searchstring.toUpperCase().trim();
  }

  OnBlurCell(field: string, _rec: Gstr2bDownload) {
    if (field == "reason")
      _rec.reason = _rec.reason.toUpperCase();
  }

  open(content: any) {
    this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
  }
  SelectDeselect() {
    this.selectdeselect = !this.selectdeselect;
    for (let rec of this.mainService.state.RecordListItc) {
      rec.rec_selected = this.selectdeselect;
    }
    this.findTotGst();
  }

  UpdateItcBluck() {

    let sPkids: string = "";//Main List
    let jvhPkids: string = "";//Main List
    let _Ctr: number = 0;
    let _BatchCtr: number = 0;
    let pendingWithClaimedFound: boolean = false;
    for (let rec of this.mainService.state.RecordListItc) {
      if (rec.rec_selected) {
        _Ctr++;
        if (rec.claim_status == 'PENDING' && !this.gs.isBlank(rec.display_claimed_period))
          pendingWithClaimedFound = true;
      }
    }

    if (_Ctr == 0) {
      alert('No Records selected');
      return;
    }

    if (pendingWithClaimedFound) {
      alert('Cannot modify PENDING status for one or more records with claimed period in different month. Please use rowwise update to modify');
      return;
    }

    if (!confirm("Update Claim Status")) {
      return;
    }


    sPkids = ""; jvhPkids = ""; _Ctr = 0; _BatchCtr = 0;
    for (let rec of this.mainService.state.RecordListItc) {
      if (rec.rec_selected) {
        _Ctr++;
        if (sPkids != "")
          sPkids += ",";
        sPkids += rec.pkid;
        if (rec.download_source == 'PURCHASE') {
          if (jvhPkids != "")
            jvhPkids += ",";
          jvhPkids += rec.pkid;
        }
      }
      if (_Ctr >= 250) {
        _BatchCtr++;
        this.UpdateItcbatchwise(sPkids, _BatchCtr, _Ctr, jvhPkids);
        sPkids = ""; jvhPkids = ""; _Ctr = 0;
      }
    }

    if (sPkids != "") {
      _BatchCtr++;
      this.UpdateItcbatchwise(sPkids, _BatchCtr, _Ctr, jvhPkids);
    }

  }

  UpdateItcbatchwise(_ids: string, _batchNo: number, _totRecsUpdt: number, _jvhId: string) {
    let SearchData2 = {
      category: this.type,
      pkid: _ids,
      claim_status: this.mainService.state.gst_recon_itc_claim_status,
      claim_period: this.mainService.state.gst_recon_itc_claim_period,
      recon_year: +this.mainService.state.gst_recon_itc_list_year,
      recon_month: +this.mainService.state.gst_recon_itc_list_month,
      save_remarks: false,
      user_code: this.gs.globalVariables.user_code,
      state_code: this.mainService.state.gst_recon_itc_list_state_code,
      jvh_pkid: _jvhId,
      match_id: '',
      doc_type: ''
    };

    this.loading = true;
    this.ErrorMessage = '';
    this.mainService.UpdateItcClaim(SearchData2)
      .subscribe(response => {
        this.loading = false;
        if (response.retvalue) {
          let pkidsArray = _ids.split(',');
          for (let i = 0; i < pkidsArray.length; i++) {
            for (let rec of this.mainService.state.RecordListItc.filter(rec => rec.pkid == pkidsArray[i])) {
              rec.claim_status = this.mainService.state.gst_recon_itc_claim_status;
              rec.row_color2 = rec.claim_status == "PENDING" ? "black" : rec.row_color;
              rec.display_claimed_period = response.retperiod;
              rec.claim_created_date = this.gs.ConvertDate2DisplayFormat(this.gs.defaultValues.today);
              rec.claim_created_by = this.gs.globalVariables.user_code;
            }
          }
        }
        console.log('Batch Competed : ', _batchNo);
        console.log('Records Updated : ', _totRecsUpdt);
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }


  UpdateItcRowWise(_id: string, _status: string, _remarks: string, _display_claim_period: string, _download_source: string, _match_id: string, _doc_type: string, _gstdiff: number = 0) {

    if (_status == 'REJECTED' || _status == 'IMS-REJECTED' || _status == 'IMS-PENDING' || _status == 'UNCLAIMED ITC REVERSAL - PY') {
      if (this.gs.isBlank(_remarks)) {
        alert('Remarks cannot be blank');
        return;
      }
    }

    if (_status == 'OP' || _status == 'P.Y') {
      alert('Selected status not allowed');
      return;
    }

    let SearchData2 = {
      category: this.type,
      pkid: _id,
      claim_status: _status,
      claim_period: this.mainService.state.gst_recon_itc_claim_period,
      remarks: _remarks,
      recon_year: +this.mainService.state.gst_recon_itc_list_year,
      recon_month: +this.mainService.state.gst_recon_itc_list_month,
      save_remarks: true,
      user_code: this.gs.globalVariables.user_code,
      display_claim_period: _display_claim_period,
      state_code: this.mainService.state.gst_recon_itc_list_state_code,
      jvh_pkid: _download_source == "PURCHASE" ? _id : '',
      match_id: _match_id,
      doc_type: _doc_type,
      download_source: _download_source,
      gst_diff: _gstdiff
    };
    this.loading = true;
    this.ErrorMessage = '';
    this.mainService.UpdateItcClaim(SearchData2)
      .subscribe(response => {
        this.loading = false;
        if (response.retvalue) {
          if (_status == 'IMS-REJECTED' || _status == 'IMS-PENDING') {
            this.mainService.state.RecordListItc.splice(this.mainService.state.RecordListItc.findIndex(rec => rec.pkid == _id), 1);
          } else {
            for (let rec2 of this.mainService.state.RecordListItc.filter(rec2 => rec2.pkid == _id)) {
              rec2.row_color2 = rec2.claim_status == "PENDING" ? "black" : rec2.row_color;
              rec2.display_claimed_period = response.retperiod;
              rec2.claim_created_date = this.gs.ConvertDate2DisplayFormat(this.gs.defaultValues.today);
              rec2.claim_created_by = this.gs.globalVariables.user_code;
            }
          }
          // alert('Save Complete');
        }
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }
  showInvoice(_rec: Gstr2bDownload) {
    if (_rec.pkid == null)
      return;
    if (_rec.download_source != 'PURCHASE')
      return;
    _rec.rec_displayed = !_rec.rec_displayed;

  }
  showGst(_rec: Gstr2bDownload) {
    if (!this.bAmendment)
      return;
    if (_rec.pkid == null)
      return;
    if (_rec.download_source != 'GSTR-2B')
      return;
    _rec.rec_displayed = !_rec.rec_displayed;

  }

  findTotGst() {
    this.mainService.state.gst_recon_itc_igst_tot = 0;
    this.mainService.state.gst_recon_itc_cgst_tot = 0;
    this.mainService.state.gst_recon_itc_sgst_tot = 0;
    if (this.bAmendment) {
      let _supGstin: string = "{F}";
      for (let rec of this.mainService.state.RecordListItc) {
        if (rec.rec_selected) {
          if (_supGstin == "{F}")
            _supGstin = rec.gstin_supplier;

          this.mainService.state.gst_recon_itc_igst_tot += rec.integrated_tax;
          this.mainService.state.gst_recon_itc_cgst_tot += rec.central_tax;
          this.mainService.state.gst_recon_itc_sgst_tot += rec.state_ut_tax;

          // if (_supGstin != rec.gstin_supplier) {
          //   alert('Different Supplier Found');
          //   break;
          // }
        }
      }
      this.mainService.state.gst_recon_itc_igst_tot = this.gs.roundNumber(this.mainService.state.gst_recon_itc_igst_tot, 2);
      this.mainService.state.gst_recon_itc_cgst_tot = this.gs.roundNumber(this.mainService.state.gst_recon_itc_cgst_tot, 2);
      this.mainService.state.gst_recon_itc_sgst_tot = this.gs.roundNumber(this.mainService.state.gst_recon_itc_sgst_tot, 2);
    }
  }

  RemoveRow(_rec: Gstr2bDownload) {

    if (!confirm("Delete Record " + _rec.invoice_number)) {
      return;
    }

    this.loading = true;
    let SearchData = {
      pkid: _rec.pkid,
      claimstatus: _rec.claim_status,
      downloadsource: _rec.download_source,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      user_code: this.gs.globalVariables.user_code,
      year_code: this.gs.globalVariables.year_code,
      type: this.type,
      invoiceno: _rec.invoice_number
    };

    this.ErrorMessage = '';
    this.mainService.DeleteRecord(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.mainService.state.RecordListItc.splice(this.mainService.state.RecordListItc.findIndex(rec => rec.pkid == _rec.pkid), 1);
        alert("Deleted Successfully");
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  showImsPendingList(_imsModal: any, _action: string = "SCREEN") {
    this.loading = true;
    let SearchData = {
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      user_code: this.gs.globalVariables.user_code,
      year_code: this.gs.globalVariables.year_code,
      type: this.type,
      report_folder: this.gs.globalVariables.report_folder,
      state_code: this.mainService.state.gst_recon_itc_list_state_code,
      state_name: this.mainService.state.gst_recon_itc_list_state_name,
      action: _action
    };

    this.ErrorMessage = '';
    this.mainService.ImsPendingList(SearchData)
      .subscribe(response => {
        this.loading = false;
        if (_action == "PRINT") {
          this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
        } else {
          this.mainService.state.RecordListImsp = response.list;
          this.open(_imsModal);
        }
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  closeModal() {
    this.modal.close();

  }

  ShowDocuments(doc: any) {

    this.open(doc);
  }


  GetDocHeaderID(doc: any) {
    this.ErrorMessage = '';
    this.loading = true;
    let SearchData = {
      state_code: '',
      download_period: ''
    };
    SearchData.download_period = this.mainService.state.gst_recon_itc_year + this.mainService.state.gst_recon_itc_month;
    SearchData.state_code = this.mainService.state.gst_recon_itc_state_code;
    this.ErrorMessage = '';
    this.mainService.GetDocHeaderID(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.doc_gst_pkid = response.gst_pkid;
        this.doc_upload_desc = this.mainService.state.gst_recon_itc_state_name + '-' + this.mainService.state.gst_recon_itc_year + ' ' + this.getMonthName(this.mainService.state.gst_recon_itc_month);
        if (this.doc_gst_pkid)
          this.open(doc);
        else
          alert('Invalid ID');
      },
        error => {
          this.loading = false;
          this.ErrorMessage = this.gs.getError(error);
          alert(this.ErrorMessage);
        });
  }

  getMonthName(_id: string) {
    let smon: string = _id;
    if (this.MonList != null) {
      var REC = this.MonList.find(rec => rec.id == _id);
      if (REC != null) {
        smon = REC.name;
      }
    }
    return smon;
  }
}
