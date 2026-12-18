import { Component, Input, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { GenJobm } from '../models/genjob';
import { GenJobService } from '../services/genjob.service';
import { SearchTable } from '../../shared/models/searchtable';
import { WarningAlertComponent } from '../../shared/warningalert/warningalert.component';

@Component({
  selector: 'app-genjobm',
  templateUrl: './genjob.component.html',
  providers: [GenJobService]
})
export class GenJobComponent {
  // Local Variables 
  title = 'GENERAL JOB MASTER';

  @ViewChild('WarnMsg') private _WarnMsg: WarningAlertComponent;
  @Input() menuid: string = '';
  @Input() type: string = '';
  InitCompleted: boolean = false;
  menu_record: any;

  /// selectedRowIndex = 0;

  disableSave = true;
  //hideLRno = true;
  //  disablecategory = true;
  //disableLRNo = false;
  loading = false;
  /// currentTab = 'LIST';

  /// searchstring = '';

  /// page_count = 0;
  /// page_current = 0;
  /// page_rows = 0;
  /// page_rowcount = 0;

  sub: any;
  urlid: string;

  porttype = 'PORT';

  /// ErrorMessage = "";
  /// InfoMessage = "";

  /// mode = '';
  /// pkid = '';


  bDocs = false;

  // Array For Displaying List
  /// RecordList: GenJobm[] = [];
  // Single Record for add/edit/view details
  Record: GenJobm = new GenJobm;

  BILLTORECORD: SearchTable = new SearchTable();
  SHIPPERRECORD: SearchTable = new SearchTable();
  SHIPPERADDRRECORD: SearchTable = new SearchTable();
  POLRECORD: SearchTable = new SearchTable();
  PODRECORD: SearchTable = new SearchTable();
  TYPERECORD: SearchTable = new SearchTable();

  bCreditLimit: boolean = false;
  showalert = false;
  CrList: any[] = [];
  unlockcustomername = '';
  unlockparentid = '';
  Mail_type: string = 'GENERAL JOB';

  constructor(
    public ms: GenJobService,
    private route: ActivatedRoute,
    private gs: GlobalService
  ) {
    /// this.page_count = 0;
    /// this.page_rows = 15;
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

    if (!this.ms.state.Initialized) {
      this.List('NEW');
      this.ms.state.Initialized = true;
    }
    /// to load add/edit screen when selected
    if (this.ms.state.mode == "ADD")
      this.ActionHandler('ADD', '');
    else if (this.ms.state.mode == "EDIT")
      this.ActionHandler('EDIT', this.ms.state.pkid);
  }

  InitComponent() {

    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
      this.bDocs = this.menu_record.rights_docs;
    }

    this.InitLov();
    this.LoadCombo();
  }

  // Destroy Will be called when this component is closed
  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  /// for restore selected row in list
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
    //    this.StatusList = response.statuslist;

    //    this.List("NEW");
    //  },
    //  error => {
    //    this.loading = false;
    //    this.ErrorMessage = this.gs.getError(error);
    //  });

    /// this.List("NEW");
  }


  InitLov() {

    this.BILLTORECORD = new SearchTable();
    this.BILLTORECORD.controlname = "BILLTO";
    this.BILLTORECORD.displaycolumn = "CODE";
    this.BILLTORECORD.type = "CUSTOMER";
    this.BILLTORECORD.where = " CUST_IS_SHIPPER = 'Y' ";
    this.BILLTORECORD.id = "";
    this.BILLTORECORD.code = "";
    this.BILLTORECORD.name = "";
    this.BILLTORECORD.parentid = "";

    this.SHIPPERRECORD = new SearchTable();
    this.SHIPPERRECORD.controlname = "SHIPPER";
    this.SHIPPERRECORD.displaycolumn = "CODE";
    this.SHIPPERRECORD.type = "CUSTOMER";
    this.SHIPPERRECORD.where = " CUST_IS_SHIPPER = 'Y' ";
    this.SHIPPERRECORD.id = "";
    this.SHIPPERRECORD.code = "";
    this.SHIPPERRECORD.name = "";
    this.SHIPPERRECORD.parentid = "";

    this.SHIPPERADDRRECORD = new SearchTable();
    this.SHIPPERADDRRECORD.controlname = "SHIPPERADDRESS";
    this.SHIPPERADDRRECORD.displaycolumn = "CODE";
    this.SHIPPERADDRRECORD.type = "CUSTOMERADDRESS";
    this.SHIPPERADDRRECORD.id = "";
    this.SHIPPERADDRRECORD.code = "";
    this.SHIPPERADDRRECORD.name = "";
    this.SHIPPERADDRRECORD.parentid = "";

    this.POLRECORD = new SearchTable();
    this.POLRECORD.controlname = "POL";
    this.POLRECORD.displaycolumn = "CODE";
    this.POLRECORD.type = "PORT";
    this.POLRECORD.id = "";
    this.POLRECORD.code = "";
    this.POLRECORD.name = "";

    this.PODRECORD = new SearchTable();
    this.PODRECORD.controlname = "POD";
    this.PODRECORD.displaycolumn = "CODE";
    this.PODRECORD.type = "PORT";
    this.PODRECORD.id = "";
    this.PODRECORD.code = "";
    this.PODRECORD.name = "";

    this.TYPERECORD = new SearchTable();
    this.TYPERECORD.controlname = "TYPE";
    this.TYPERECORD.displaycolumn = "CODE";
    this.TYPERECORD.type = "GENERAL JOB TYPES";
    this.TYPERECORD.id = "";
    this.TYPERECORD.code = "";
    this.TYPERECORD.name = "";

  }

  LovSelected(_Record: SearchTable) {
    let bchange: boolean = false;
    if (_Record.controlname == 'SHIPPER') {
      bchange = false;
      if (this.Record.gj_shipper_id != _Record.id)
        bchange = true;
      this.Record.gj_shipper_id = _Record.id;
      this.Record.gj_shipper_name = _Record.name;

      if (bchange) {
        this.SHIPPERADDRRECORD = new SearchTable();
        this.SHIPPERADDRRECORD.controlname = "SHIPPERADDRESS";
        this.SHIPPERADDRRECORD.type = "CUSTOMERADDRESS";
        this.SHIPPERADDRRECORD.displaycolumn = "CODE";
        this.SHIPPERADDRRECORD.id = "";
        this.SHIPPERADDRRECORD.code = "";
        this.SHIPPERADDRRECORD.name = "";
        this.SHIPPERADDRRECORD.parentid = this.Record.gj_shipper_id;
        this.Record.gj_shipper_br_addr = "";
      }

    }

    else if (_Record.controlname == "SHIPPERADDRESS") {

      this.Record.gj_shipper_br_id = _Record.id;
      this.Record.gj_shipper_br_no = _Record.code;
      this.Record.gj_shipper_br_addr = this.GetBrAddress(_Record.name).address;
    }


    else if (_Record.controlname == "POL") {
      this.Record.gj_pol_id = _Record.id;
      this.Record.gj_pol_code = _Record.code;
      this.Record.gj_pol_name = _Record.name;
    }

    else if (_Record.controlname == "POD") {
      this.Record.gj_pod_id = _Record.id;
      this.Record.gj_pod_code = _Record.code;
      this.Record.gj_pod_name = _Record.name;
    }
    else if (_Record.controlname == "TYPE") {
      this.Record.gj_type_id = _Record.id;
      this.Record.gj_type_code = _Record.code;
      this.Record.gj_type_name = _Record.name;
    } else if (_Record.controlname == "BILLTO") {
      this.Record.hbl_billto_id = _Record.id;
      this.Record.hbl_billto_code = _Record.code;
      this.Record.hbl_billto_name = _Record.name;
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

    if (this.ms.state.mode == "ADD" && this.gs.globalVariables.year_closed == "Y")
      this._WarnMsg.show("Financial Year (" + this.gs.globalVariables.year_name + ") closed. No Changes allowed.");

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

    this.ms.state.old_shipper_id = '';
    this.ms.state.old_billto_id = '';
    this.ms.state.pkid = this.gs.getGuid();
    this.Record = new GenJobm();
    this.Record.gj_pkid = this.ms.state.pkid;
    this.Record.gj_job_prefix = '';
    this.Record.rec_category = '';
    this.Record.gj_job_date = this.gs.defaultValues.today;
    this.Record.gj_shipper_inv_no = '';
    this.Record.gj_licence_no = '';
    this.Record.gj_status = '';
    this.Record.gj_shipper_id = '';
    this.Record.gj_shipper_code = '';
    this.Record.gj_shipper_name = '';
    this.Record.gj_shipper_br_id = '';
    this.Record.gj_shipper_br_no = '';
    this.Record.gj_shipper_br_addr = '';
    this.Record.gj_pol_id = '';
    this.Record.gj_pol_code = '';
    this.Record.gj_pol_name = '';
    this.Record.gj_pod_id = '';
    this.Record.gj_pod_code = '';
    this.Record.gj_pod_name = '';
    this.Record.gj_container_no = '';
    this.Record.gj_seal_no = '';
    this.Record.gj_igmitem_no = '';
    this.Record.gj_loaded_on = '';
    this.Record.gj_unloaded_on = '';
    this.Record.gj_cfs = '';
    this.Record.gj_from = '';
    this.Record.gj_to1 = '';
    this.Record.gj_to2 = '';
    this.Record.gj_type_id = '';
    this.Record.gj_type_code = '';
    this.Record.gj_type_name = '';
    this.Record.gj_remarks = '';
    this.Record.gj_consignee_name = '';
    this.Record.gj_consignee_add1 = '';
    this.Record.gj_consignee_add2 = '';
    this.Record.gj_consignee_add3 = '';
    this.Record.gj_vehicle_no = '';
    this.Record.gj_cargo = '';
    this.Record.gj_booking_no = '';
    this.Record.gj_liner_name = '';
    this.Record.gj_vessel = '';
    this.Record.gj_gr_wt = 0;
    this.Record.gj_cartons = '';
    this.Record.gj_lr_no = '';
    this.Record.gj_our_refno = '';
    this.Record.gj_mbl_no = '';
    this.Record.gj_hbl_no = '';
    this.Record.gj_frt_status = '';
    this.Record.gj_cha_name = '';
    this.Record.gj_sb_no = '';
    this.Record.gj_commodity = '';
    this.Record.gj_pack_list_no = '';
    this.Record.gj_refno = ''
    this.Record.gj_driver_name = '';
    this.Record.hbl_beno = '';
    this.Record.hbl_bedate = '';
    this.Record.hbl_billto_id = '';
    this.Record.hbl_billto_code = '';
    this.Record.hbl_billto_name = '';
    this.InitLov();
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

  LoadData(_Record: GenJobm) {
    this.Record = _Record;
    //this.Record.AddressList = _Record.AddressList;

    this.InitLov();

    this.BILLTORECORD.id = this.Record.hbl_billto_id;
    this.BILLTORECORD.code = this.Record.hbl_billto_code;
    this.BILLTORECORD.name = this.Record.hbl_billto_name;

    this.SHIPPERRECORD.id = this.Record.gj_shipper_id;
    this.SHIPPERRECORD.code = this.Record.gj_shipper_code;
    this.SHIPPERRECORD.name = this.Record.gj_shipper_name;

    this.SHIPPERADDRRECORD.id = this.Record.gj_shipper_br_id;
    this.SHIPPERADDRRECORD.code = this.Record.gj_shipper_br_no;
    this.SHIPPERADDRRECORD.parentid = this.Record.gj_shipper_id;

    this.POLRECORD.id = this.Record.gj_pol_id;
    this.POLRECORD.code = this.Record.gj_pol_code;
    this.POLRECORD.name = this.Record.gj_pol_name;

    this.PODRECORD.id = this.Record.gj_pod_id;
    this.PODRECORD.code = this.Record.gj_pod_code;
    this.PODRECORD.name = this.Record.gj_pod_name;

    this.TYPERECORD.id = this.Record.gj_type_id;
    this.TYPERECORD.code = this.Record.gj_type_code;
    this.TYPERECORD.name = this.Record.gj_type_name;

    // old shipper id and bill to id
    this.ms.state.old_shipper_id = this.Record.gj_shipper_id;
    this.ms.state.old_billto_id = this.Record.hbl_billto_id;

    this.Record.rec_mode = this.ms.state.mode;
  }


  Save() {
    try {
      if (this.ms.state.old_shipper_id != this.Record.gj_shipper_id || this.ms.state.old_billto_id != this.Record.hbl_billto_id)
        this.CheckCrLimit(true);
      else
        this.SaveFinal();
    }
    catch (error) {
      this.ms.state.ErrorMessage = this.gs.getError(error);
      alert(this.ms.state.ErrorMessage);
    }
  }

  // Save Data
  SaveFinal() {
    if (!this.allvalid())
      return;
    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.Record._globalvariables = this.gs.globalVariables;
    this.ms.Save(this.Record)
      .subscribe(response => {
        this.loading = false;
        if (this.ms.state.mode == 'ADD') {
          this.Record.gj_job_prefix = response.genjobprefix;
        }
        this.ms.state.InfoMessage = "Save Complete";
        this.ms.state.mode = 'EDIT';
        this.Record.rec_mode = this.ms.state.mode;

        this.Record.gj_unlockid = '';
        this.ms.state.old_shipper_id = this.Record.gj_shipper_id;
        this.ms.state.old_billto_id = this.Record.hbl_billto_id;
        this.RefreshList();
        alert(this.ms.state.InfoMessage);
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

    if (this.Record.gj_job_date.trim().length <= 0) {
      bret = false;
      sError += "\n\r | Date Cannot Be Blank";
    }

    if (this.Record.gj_type_id.trim().length <= 0) {
      bret = false;
      sError += "\n\r | Type Cannot Be Blank";
    }

    if (this.Record.gj_shipper_id.trim().length <= 0) {
      bret = false;
      sError += "\n\r | Shipper Cannot Be Blank";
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
    var REC = this.ms.state.RecordList.find(rec => rec.gj_pkid == this.Record.gj_pkid);
    if (REC == null) {
      this.ms.state.RecordList.push(this.Record);
      this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
    }
    else {
      REC.gj_job_prefix = this.Record.gj_job_prefix;
      REC.rec_category = this.Record.rec_category;
      REC.gj_job_date = this.Record.gj_job_date;
      REC.gj_shipper_name = this.Record.gj_shipper_name;
      REC.gj_status = this.Record.gj_status;
      REC.gj_pol_name = this.Record.gj_pol_name;
      REC.gj_pod_name = this.Record.gj_pod_name;
      REC.gj_refno = this.Record.gj_refno;
      REC.hbl_billto_name = this.Record.hbl_billto_name;
    }
  }


  OnBlur(field: string) {
    if (field == 'gj_shipper_inv_no') {
      this.Record.gj_shipper_inv_no = this.Record.gj_shipper_inv_no.toUpperCase();
    }
    if (field == 'gj_licence_no') {
      this.Record.gj_licence_no = this.Record.gj_licence_no.toUpperCase();
    }
    if (field == 'gj_container_no') {
      this.Record.gj_container_no = this.Record.gj_container_no.toUpperCase();
    }
    if (field == 'gj_seal_no') {
      this.Record.gj_seal_no = this.Record.gj_seal_no.toUpperCase();
    }
    if (field == 'gj_igmitem_no') {
      this.Record.gj_igmitem_no = this.Record.gj_igmitem_no.toUpperCase();
    }
    if (field == 'gj_cfs') {
      this.Record.gj_cfs = this.Record.gj_cfs.toUpperCase();
    }
    if (field == 'gj_from') {
      this.Record.gj_from = this.Record.gj_from.toUpperCase();
    }
    if (field == 'gj_to1') {
      this.Record.gj_to1 = this.Record.gj_to1.toUpperCase();
    }
    if (field == 'gj_to2') {
      this.Record.gj_to2 = this.Record.gj_to2.toUpperCase();
    }
    if (field == 'gj_remarks') {
      this.Record.gj_remarks = this.Record.gj_remarks.toUpperCase();
    }
    if (field == 'gj_consignee_name') {
      this.Record.gj_consignee_name = this.Record.gj_consignee_name.toUpperCase();
    }
    if (field == 'gj_consignee_add1') {
      this.Record.gj_consignee_add1 = this.Record.gj_consignee_add1.toUpperCase();
    }
    if (field == 'gj_consignee_add2') {
      this.Record.gj_consignee_add2 = this.Record.gj_consignee_add2.toUpperCase();
    }
    if (field == 'gj_consignee_add3') {
      this.Record.gj_consignee_add3 = this.Record.gj_consignee_add3.toUpperCase();
    }
    if (field == 'gj_vehicle_no') {
      this.Record.gj_vehicle_no = this.Record.gj_vehicle_no.toUpperCase();
    }
    if (field == 'gj_cargo') {
      this.Record.gj_cargo = this.Record.gj_cargo.toUpperCase();
    }
    if (field == 'gj_booking_no') {
      this.Record.gj_booking_no = this.Record.gj_booking_no.toUpperCase();
    }
    if (field == 'gj_liner_name') {
      this.Record.gj_liner_name = this.Record.gj_liner_name.toUpperCase();
    }
    if (field == 'gj_vessel') {
      this.Record.gj_vessel = this.Record.gj_vessel.toUpperCase();
    }

    if (field == 'gj_gr_wt') {
      this.Record.gj_gr_wt = this.gs.roundNumber(this.Record.gj_gr_wt, 3);
    }
    if (field == 'gj_cartons') {
      this.Record.gj_cartons = this.Record.gj_cartons.toUpperCase();
    }

    if (field == 'gj_mbl_no') {
      this.Record.gj_mbl_no = this.Record.gj_mbl_no.toUpperCase();
    }

    if (field == 'gj_hbl_no') {
      this.Record.gj_hbl_no = this.Record.gj_hbl_no.toUpperCase();
    }

    if (field == 'gj_frt_status') {
      this.Record.gj_frt_status = this.Record.gj_frt_status.toUpperCase();
    }

    if (field == 'gj_cha_name') {
      this.Record.gj_cha_name = this.Record.gj_cha_name.toUpperCase();
    }

    if (field == 'gj_sb_no') {
      this.Record.gj_sb_no = this.Record.gj_sb_no.toUpperCase();
    }

    if (field == 'gj_commodity') {
      this.Record.gj_commodity = this.Record.gj_commodity.toUpperCase();
    }
    if (field == 'gj_pack_list_no') {
      this.Record.gj_pack_list_no = this.Record.gj_pack_list_no.toUpperCase();
    }
    if (field == 'gj_lr_no') {
      this.Record.gj_lr_no = this.Record.gj_lr_no.toUpperCase();
    }
    if (field == 'gj_refno') {
      this.Record.gj_refno = this.Record.gj_refno.toUpperCase();
    }
    if (field == 'gj_driver_name') {
      this.Record.gj_driver_name = this.Record.gj_driver_name.toUpperCase();
    }
    if (field == 'hbl_beno') {
      this.Record.hbl_beno = this.Record.hbl_beno.toUpperCase();
    }

  }

  Close() {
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


  GenerateLRNo(Id: string) {
    this.loading = true;
    let SearchData = {
      pkid: Id,
      company_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      year_code: this.gs.globalVariables.year_code
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.GenerateLRNo(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.Record.gj_lr_no = response.genlrnoprefix;
        this.Record.gj_our_refno = response.genrefnoprefix;
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

  folder_id: string;
  PrintLrReceipt(_type: string = 'PDF') {
    this.ms.state.ErrorMessage = ''

    if (this.ms.state.pkid.length <= 0) {
      this.ms.state.ErrorMessage = "\n\r | Invalid ID";
    }

    if (this.ms.state.ErrorMessage.length > 0) {
      alert(this.ms.state.ErrorMessage);
      return;
    }


    this.loading = true;
    this.folder_id = this.gs.getGuid();

    let SearchData = {
      type: '',
      pkid: '',
      report_folder: '',
      folderid: '',
      company_code: '',
      branch_code: ''
    }

    SearchData.pkid = this.ms.state.pkid;
    SearchData.report_folder = this.gs.globalVariables.report_folder;
    SearchData.company_code = this.gs.globalVariables.comp_code;
    SearchData.branch_code = this.gs.globalVariables.branch_code;
    SearchData.folderid = this.folder_id;


    this.ms.state.ErrorMessage = '';
    this.ms.PrintReceipt(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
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


  CheckCrLimit(bCallSave: boolean = false) {

    if (this.Record.gj_shipper_id == "") {
      alert('Shipper cannot be blank');
      return;
    }

    this.loading = true;
    let SearchData = {
      type: 'GENERAL JOB',
      searchfrom: 'JOB',
      comp_code: this.gs.globalVariables.comp_code,
      branch_code: this.gs.globalVariables.branch_code,
      customerid: this.Record.gj_shipper_id,
      billtoid: this.Record.hbl_billto_id,
      consigneeid: ''
    };

    this.ms.state.ErrorMessage = '';
    this.ms.state.InfoMessage = '';
    this.ms.GetCreditLimit(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.CrList = response.list;
        this.bCreditLimit = response.retvalue;
        this.unlockparentid = response.unlockparentid;
        this.unlockcustomername = response.unlockcustomername;

        if (!this.bCreditLimit) {
          this.ms.state.ErrorMessage = response.message;

          this.showalert = true;
          //alert(response.message);

        }
        if (this.bCreditLimit && bCallSave) {
          if (response.unlockid != '') {
            this.Record.gj_unlockid = response.unlockid;
          }
          this.SaveFinal();
        }
      },
        error => {
          this.loading = false;
          this.ms.state.ErrorMessage = this.gs.getError(error);
          alert(this.ms.state.ErrorMessage);
        });
  }

}
