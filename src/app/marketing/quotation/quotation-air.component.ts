import { Component, Input, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Mark_Qtnm, Mark_Qtnd, SaveTermsData } from '../models/quotation';
import { QuotationAirService } from '../services/quotationair.service';
import { SearchTable } from '../../shared/models/searchtable';
import { Param } from '../../master/models/param';
import { GenRemarks } from '../../shared/models/genremarks';
import { WarningMsg } from '../../shared/models/warningmsg';
import { WarningAlert2Component } from '../../shared/warningalert/warningalert2.component';

@Component({
    selector: 'app-quotation-air',
    templateUrl: './quotation-air.component.html',
    providers: [QuotationAirService]
})
export class QuotationAirComponent {

    // Local Variables 
    title = 'Quotation';
    @ViewChild('WarnMsg') private _WarnMsg: WarningAlert2Component;
    @Input() iisModalWindow: string = 'N';
    @Input() menuid: string = '';
    @Input() type: string = '';
    @Input() clientType: string = '';

    InitCompleted: boolean = false;
    menu_record: any;

    /// selectedRowIndex = 0;

    modal: any;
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

    bChanged: boolean;
    total_amt: number = 0;
    total_famt: number = 0;
    /// ErrorMessage = "";
    /// InfoMessage = "";
    detailMode = "ADD";
    str_total_amt = "";
    carrier_lov = "CARRIER";
    acc_sWhere = " actype_name in ('DIRECT EXPENSE','INDIRECT EXPENSE','DIRECT INCOME','INDIRECT INCOME') ";
    /// mode = '';
    /// pkid = '';
    isPrevDetails: boolean = false;
    showclosebutton: boolean = true;
    QtnCategoryList: Param[] = [];
    // Array For Displaying List
    /// RecordList: Mark_Qtnm[] = [];
    // Single Record for add/edit/view details
    Record: Mark_Qtnm = new Mark_Qtnm;
    TermList: Mark_Qtnm[] = [];
    FullTermList: Mark_Qtnm[] = [];
    Recorddet: Mark_Qtnd = new Mark_Qtnd;
    CUSTRECORD: SearchTable = new SearchTable();
    CUSTADDRECORD: SearchTable = new SearchTable();
    CONTRECORD: SearchTable = new SearchTable();
    WarningList: WarningMsg[] = [];
    print_format: string = "DETAIL";

    sSubject: string = '';
    sMsg: string = '';
    sHtml: string = '';
    sTo_ids: string = '';
    AttachList: any[] = [];
    IsCompany: boolean = false;
    IsAdmin: boolean = false;
    bPrint: boolean = false;
    bEmail: boolean = false;
    bDocs: boolean = false;

    constructor(
        private modalService: NgbModal,
        public ms: QuotationAirService,
        private route: ActivatedRoute,
        public gs: GlobalService
    ) {
        /// this.page_count = 0;
        /// this.page_rows = 25;
        /// this.page_current = 0;
        this.InitLov();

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
        
        /// to load add/edit screen when selected
        if (this.ms.state.mode == "ADD")
            this.ActionHandler('LIST', '');
        else if (this.ms.state.mode == "EDIT")
            this.ActionHandler('EDIT', this.ms.state.pkid);

        if(!this.ms.state.Initialized){
            this.List('NEW');
            this.ms.state.Initialized = true;
        }
    }

    InitComponent() {
        this.IsAdmin = false;
        this.IsCompany = false;
        this.bPrint = false;
        this.bEmail = false;
        this.bDocs = false;
        if (this.type == "AIR")
            this.carrier_lov = "AIR CARRIER";
        else
            this.carrier_lov = "CARRIER";
        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record) {
            this.title = this.menu_record.menu_name;
            if (this.menu_record.rights_admin)
                this.IsAdmin = true;
            if (this.menu_record.rights_company)
                this.IsCompany = true;
            if (this.menu_record.rights_print)
                this.bPrint = true;
            if (this.menu_record.rights_email)
                this.bEmail = true;
            if (this.menu_record.rights_docs)
                this.bDocs = true;
        }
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

        this.CUSTRECORD = new SearchTable();
        this.CUSTRECORD.controlname = "QUOTE-TO";
        this.CUSTRECORD.displaycolumn = "CODE";
        this.CUSTRECORD.type = "CUSTOMER";
        this.CUSTRECORD.where = "";
        this.CUSTRECORD.id = "";
        this.CUSTRECORD.code = "";
        this.CUSTRECORD.name = "";

        this.CUSTADDRECORD = new SearchTable();
        this.CUSTADDRECORD.controlname = "QUOTE-TO-ADDR";
        this.CUSTADDRECORD.displaycolumn = "CODE";
        this.CUSTADDRECORD.type = "CUSTOMERADDRESS";
        this.CUSTADDRECORD.id = "";
        this.CUSTADDRECORD.code = "";
        this.CUSTADDRECORD.name = "";
        this.CUSTADDRECORD.parentid = "";

        this.CONTRECORD = new SearchTable();
        this.CONTRECORD.controlname = "CONTACTS";
        this.CONTRECORD.displaycolumn = "CODE";
        this.CONTRECORD.type = "MARKETING CONTACT";
        this.CONTRECORD.where = "";
        this.CONTRECORD.id = "";
        this.CONTRECORD.code = "";
        this.CONTRECORD.name = "";
    }

    LoadCombo() {
        this.loading = true;
        let SearchData = {
            type: 'type',
            comp_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code
        };
        SearchData.comp_code = this.gs.globalVariables.comp_code;
        SearchData.branch_code = this.gs.globalVariables.branch_code;
        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';
        this.ms.LoadDefault(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.QtnCategoryList = response.qtncategorylist;
                this.FullTermList = response.termlist;
                // this.List("NEW"); //remarked for showing list saved in loadstate
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }


    LovSelected(_Record: any) {
        if (_Record.controlname == "QUOTE-TO") {
            if (this.Record.qtnm_to_id != _Record.id) {
                this.Record.qtnm_to_id = _Record.id;
                this.Record.qtnm_to_code = _Record.code;
                if (this.Record.qtnm_to_id) {
                    this.Record.qtnm_to_name = _Record.name;
                    this.Record.qtnm_to_addr1 = '';
                    this.Record.qtnm_to_addr2 = '';
                    this.Record.qtnm_to_addr3 = '';
                    this.Record.qtnm_to_addr4 = '';

                    this.CUSTADDRECORD = new SearchTable();
                    this.CUSTADDRECORD.controlname = "QUOTE-TO-ADDR";
                    this.CUSTADDRECORD.displaycolumn = "CODE";
                    this.CUSTADDRECORD.type = "CUSTOMERADDRESS";
                    this.CUSTADDRECORD.id = "";
                    this.CUSTADDRECORD.code = "";
                    this.CUSTADDRECORD.name = "";
                    this.CUSTADDRECORD.parentid = this.Record.qtnm_to_id;

                    this.Record.qtnm_cont_id = '';
                    this.Record.qtnm_cont_code = '';
                    this.CONTRECORD = new SearchTable();
                    this.CONTRECORD.controlname = "CONTACTS";
                    this.CONTRECORD.displaycolumn = "CODE";
                    this.CONTRECORD.type = "MARKETING CONTACT";
                    this.CONTRECORD.where = "";
                    this.CONTRECORD.id = "";
                    this.CONTRECORD.code = "";
                    this.CONTRECORD.name = "";

                    this.WarningList = new Array<WarningMsg>();
                    let _Rec = new WarningMsg();
                    if (_Record.col2 != "") {
                        _Rec = new WarningMsg();
                        _Rec.cust_category = "QUOTE-TO";
                        _Rec.cust_name = _Record.name;
                        _Rec.message_type = "MEMO";
                        _Rec.message = _Record.col2;
                        _Rec.ctr = this.WarningList.length + 1;
                        this.WarningList.push(_Rec);
                    }
                    if (!this.gs.isBlank(this._WarnMsg)) {
                        this._WarnMsg.show(this.WarningList);
                    }
                }
            }
        }
        if (_Record.controlname == "QUOTE-TO-ADDR") {
            this.Record.qtnm_to_br_id = _Record.id;
            this.SearchRecord("CUSTOMERADDRESS", this.Record.qtnm_to_br_id, this.Record.qtnm_to_id);
        }
        if (_Record.controlname == "CONTACTS") {
            if (this.Record.qtnm_cont_id != _Record.id) {
                this.Record.qtnm_cont_id = _Record.id;
                this.Record.qtnm_cont_code = _Record.code;
                if (this.Record.qtnm_cont_id) {
                    this.Record.qtnm_to_name = _Record.name;
                    this.Record.qtnm_to_addr1 = _Record.col1;
                    this.Record.qtnm_to_addr2 = _Record.col2;
                    this.Record.qtnm_to_addr3 = _Record.col3;
                    this.Record.qtnm_to_addr4 = '';

                    this.Record.qtnm_to_id = '';
                    this.Record.qtnm_to_code = '';
                    this.CUSTRECORD = new SearchTable();
                    this.CUSTRECORD.controlname = "QUOTE-TO";
                    this.CUSTRECORD.displaycolumn = "CODE";
                    this.CUSTRECORD.type = "CUSTOMER";
                    this.CUSTRECORD.where = "";
                    this.CUSTRECORD.id = "";
                    this.CUSTRECORD.code = "";
                    this.CUSTRECORD.name = "";
                    this.Record.qtnm_to_br_id = '';
                    this.CUSTADDRECORD = new SearchTable();
                    this.CUSTADDRECORD.controlname = "QUOTE-TO-ADDR";
                    this.CUSTADDRECORD.displaycolumn = "CODE";
                    this.CUSTADDRECORD.type = "CUSTOMERADDRESS";
                    this.CUSTADDRECORD.id = "";
                    this.CUSTADDRECORD.code = "";
                    this.CUSTADDRECORD.name = "";
                    this.CUSTADDRECORD.parentid = this.Record.qtnm_to_id;

                    this.WarningList = new Array<WarningMsg>();
                    let _Rec = new WarningMsg();
                    if (_Record.col10 != "") {
                        _Rec = new WarningMsg();
                        _Rec.cust_category = "QUOTE-TO";
                        _Rec.cust_name = _Record.name;
                        _Rec.message_type = "MEMO";
                        _Rec.message = _Record.col10;
                        _Rec.ctr = this.WarningList.length + 1;
                        this.WarningList.push(_Rec);
                    }
                    if (!this.gs.isBlank(this._WarnMsg)) {
                        this._WarnMsg.show(this.WarningList);
                    }
                }
            }
        }
        if (_Record.controlname == "SALESMAN") {
            this.Record.qtnm_salesman_id = _Record.id;
            this.Record.qtnm_salesman_name = _Record.name;
        }
        if (_Record.controlname == "CURR") {
            this.Record.qtnm_curr_code = _Record.code;
            this.Record.qtnm_exrate = _Record.rate;
            this.FindListTotal();
        }
        if (_Record.controlname == "POR") {
            this.Record.qtnm_por_id = _Record.id;
            this.Record.qtnm_por_code = _Record.code;
            this.Record.qtnm_por_name = _Record.name;
        }
        if (_Record.controlname == "POL") {
            this.Record.qtnm_pol_id = _Record.id;
            this.Record.qtnm_pol_code = _Record.code;
            this.Record.qtnm_pol_name = _Record.name;
        }
        if (_Record.controlname == "POD") {
            this.Record.qtnm_pod_id = _Record.id;
            this.Record.qtnm_pod_code = _Record.code;
            this.Record.qtnm_pod_name = _Record.name;
        }
        if (_Record.controlname == "POFD") {
            this.Record.qtnm_pofd_id = _Record.id;
            this.Record.qtnm_pofd_code = _Record.code;
            this.Record.qtnm_pofd_name = _Record.name;
        }
        if (_Record.controlname == "ACCTM") {
            this.Recorddet.qtnd_acc_id = _Record.id;
            this.Recorddet.qtnd_acc_code = _Record.code;
            this.Recorddet.qtnd_acc_name = _Record.name;
        }
        if (_Record.controlname == "CURRENCY") {
            this.Recorddet.qtnd_curr_id = _Record.id;
            this.Recorddet.qtnd_curr_code = _Record.code;
            this.Recorddet.qtnd_exrate = _Record.rate;
            this.bChanged = true;
            this.OnBlur('qtnd_exrate');
        }
        if (_Record.controlname == "CNTRTYPE") {
            this.Recorddet.qtnd_cntr_type_id = _Record.id;
            this.Recorddet.qtnd_cntr_type_code = _Record.code;
        }
        if (_Record.controlname == "CARRIER") {
            this.Record.qtnm_carrier_id = _Record.id;
            this.Record.qtnm_carrier_code = _Record.code;
            this.Record.qtnm_carrier_name = _Record.name;
        }
        if (_Record.controlname == "CARRIER-DETAIL") {
            this.Recorddet.qtnd_carrier_id = _Record.id;
            this.Recorddet.qtnd_carrier_code = _Record.code;
            this.Recorddet.qtnd_carrier_name = _Record.name;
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
            this.restoreRowPosition();// to restore row when return to list from edit/add screen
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
            branch_code: this.gs.globalVariables.branch_code,
            year_code: this.gs.globalVariables.year_code,
            user_id: this.gs.globalVariables.user_pkid,
            user_code: this.gs.globalVariables.user_code,
            iscompany: this.IsCompany,
            isadmin: this.IsAdmin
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

    NewRecord() {
        this.print_format = "DETAIL";
        this.ms.state.pkid = this.gs.getGuid();
        this.Record = new Mark_Qtnm();
        this.Record.qtnm_pkid = this.ms.state.pkid;
        this.Record.qtnm_cfno = 0;
        this.Record.qtnm_no = '';
        this.Record.qtnm_to_id = '';
        this.Record.qtnm_to_code = '';
        this.Record.qtnm_to_br_id = '';
        this.Record.qtnm_to_br_no = '';
        this.Record.qtnm_to_name = '';
        this.Record.qtnm_to_addr1 = '';
        this.Record.qtnm_to_addr2 = '';
        this.Record.qtnm_to_addr3 = '';
        this.Record.qtnm_to_addr4 = '';
        this.Record.qtnm_cont_id = '';
        this.Record.qtnm_cont_code = '';
        this.Record.qtnm_date = this.gs.defaultValues.today;
        this.Record.qtnm_quot_by = '';
        this.Record.qtnm_validity = '';
        this.Record.qtnm_salesman_id = this.gs.globalVariables.sman_id;
        this.Record.qtnm_salesman_name = this.gs.globalVariables.sman_name;
        this.Record.qtnm_move_type = '';
        this.Record.qtnm_por_id = '';
        this.Record.qtnm_por_code = '';
        this.Record.qtnm_por_name = '';
        this.Record.qtnm_pol_id = '';
        this.Record.qtnm_pol_code = '';
        this.Record.qtnm_pol_name = '';
        this.Record.qtnm_pod_id = '';
        this.Record.qtnm_pod_code = '';
        this.Record.qtnm_pod_name = '';
        this.Record.qtnm_pld_name = '';
        this.Record.qtnm_pofd_id = '';
        this.Record.qtnm_pofd_code = '';
        this.Record.qtnm_pofd_name = '';
        this.Record.qtnm_commodity = '';
        this.Record.qtnm_package = '';
        this.Record.qtnm_pcs = '';
        this.Record.qtnm_type = this.type == 'GENERAL' ? 'SEA EXPORT' : 'EXPORT';
        this.Record.qtnm_kgs = 0;
        this.Record.qtnm_lbs = 0;
        this.Record.qtnm_cbm = 0;
        this.Record.qtnm_cft = 0;
        this.Record.qtnm_tot_amt = 0;
        this.Record.qtnm_tot_famt = 0;
        this.Record.qtnm_subjects = '';
        this.Record.qtnm_remarks = '';
        this.Record.qtnm_office_use = '';
        this.Record.rec_files_attached = '';
        this.Record.qtnm_transtime = '';
        this.Record.qtnm_routing = '';
        this.Record.qtnm_curr_code = this.gs.defaultValues.param_curr_local_code;
        this.Record.qtnm_exrate = 1;
        this.Record.qtnm_round_off = 0;
        this.Record.rec_mode = this.ms.state.mode;
        this.Record.qtnm_print_tot = false;
        this.Record.qtnm_cntr_size = '';
        this.Record.qtnm_incoterm = '';
        this.Record.qtnm_carrier_id = '';
        this.Record.qtnm_carrier_code = '';
        this.Record.qtnm_carrier_name = '';
        this.Record.qtnm_dimensions = '';
        this.Record.qtnm_chwt = 0;
        this.Record.qtnm_Length = 0;
        this.Record.qtnm_breadth = 0;
        this.Record.qtnm_height = 0;
        this.Record.qtnm_dim_unit = '';
        this.Record.rec_category = this.type;
        this.total_amt = 0;
        this.total_famt = 0;
        this.str_total_amt = '';
        this.InitLov();
        this.Record.qtnm_detList = new Array<Mark_Qtnd>();
        this.Record.qtnm_remList = new Array<GenRemarks>();
        this.TermList = new Array<Mark_Qtnm>();
        this.NewDetRecord();
        this.NewRemarkRecord();
        this.GetTermsAndConditions();
    }

    NewDetRecord() {
        this.detailMode = "ADD";
        let _preRecDet = this.Recorddet;
        this.Recorddet = new Mark_Qtnd();
        this.Recorddet.qtnd_pkid = this.gs.getGuid();
        this.Recorddet.qtnd_parent_id = this.ms.state.pkid;
        this.Recorddet.qtnd_acc_id = '';
        this.Recorddet.qtnd_acc_code = '';
        this.Recorddet.qtnd_acc_name = '';
        this.Recorddet.qtnd_qty = 1;
        this.Recorddet.qtnd_rate = 0;
        this.Recorddet.qtnd_amt = 0;
        this.Recorddet.qtnd_total = 0;
        this.Recorddet.qtnd_ftotal = 0;
        this.Recorddet.qtnd_remarks = '';
        this.Recorddet.qtnd_type = this.type == "AIR" ? 'NOS' : 'INVOICE';
        this.Recorddet.qtnd_cntr_type_id = '';
        this.Recorddet.qtnd_cntr_type_code = '';
        this.Recorddet.qtnd_curr_id = this.gs.defaultValues.param_curr_local_id;
        this.Recorddet.qtnd_curr_code = this.gs.defaultValues.param_curr_local_code;
        this.Recorddet.qtnd_category = '';
        this.Recorddet.qtnd_category_id = '';
        this.Recorddet.qtnd_exrate = 1;
        this.Recorddet.qtnd_carrier_id = '';
        this.Recorddet.qtnd_carrier_code = '';
        this.Recorddet.qtnd_carrier_name = '';
        this.Recorddet.qtnd_frequency = '';
        this.Recorddet.qtnd_routing = '';
        this.Recorddet.qtnd_transitdays = '';


        this.Initdefault();

        if (this.isPrevDetails) {
            this.Recorddet.qtnd_type = _preRecDet.qtnd_type;
            this.Recorddet.qtnd_cntr_type_id = _preRecDet.qtnd_cntr_type_id;
            this.Recorddet.qtnd_cntr_type_code = _preRecDet.qtnd_cntr_type_code;
            this.Recorddet.qtnd_curr_id = _preRecDet.qtnd_curr_id;
            this.Recorddet.qtnd_curr_code = _preRecDet.qtnd_curr_code;
            this.Recorddet.qtnd_category = _preRecDet.qtnd_category;
            this.Recorddet.qtnd_category_id = _preRecDet.qtnd_category_id;
            this.Recorddet.qtnd_exrate = _preRecDet.qtnd_exrate;
            this.Recorddet.qtnd_frequency = _preRecDet.qtnd_frequency;
            this.Recorddet.qtnd_routing = _preRecDet.qtnd_routing;
            this.Recorddet.qtnd_transitdays = _preRecDet.qtnd_transitdays;
            this.Recorddet.qtnd_remarks = _preRecDet.qtnd_remarks;
        }
    }

    Initdefault() {
        if (this.QtnCategoryList != null) {
            var REC = this.QtnCategoryList.find(rec => rec.param_name == 'CLEARING');
            if (REC != null) {
                this.Recorddet.qtnd_category_id = REC.param_pkid;
            }
        }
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
                this.NewDetRecord();
                if (!this.gs.isBlank(this._WarnMsg)) {
                    this._WarnMsg.show(response.waringmsg);
                }
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }

    LoadData(_Record: Mark_Qtnm) {
        this.Record = _Record;
        this.Record.rec_mode = this.ms.state.mode;
        if (this.gs.isBlank(this.Record.qtnm_detList))
            this.Record.qtnm_detList = new Array<Mark_Qtnd>();
        if (this.gs.isBlank(this.Record.qtnm_remList))
            this.Record.qtnm_remList = new Array<GenRemarks>();
        if (this.Record.qtnm_remList.length == 0)
            this.NewRemarkRecord();
        this.FindListTotal();
        this.GetTermsAndConditions();

        this.InitLov();
        this.CUSTRECORD.id = this.Record.qtnm_to_id;
        this.CUSTRECORD.code = this.Record.qtnm_to_code;
        this.CUSTADDRECORD.id = this.Record.qtnm_to_br_id;
        this.CUSTADDRECORD.code = this.Record.qtnm_to_br_no;
        this.CUSTADDRECORD.parentid = this.Record.qtnm_to_id;
        this.CONTRECORD.id = this.Record.qtnm_cont_id;
        this.CONTRECORD.code = this.Record.qtnm_cont_code;
        //Fill Duplicate Quotation
        if (this.ms.state.mode == "ADD") {
            this.Record.qtnm_pkid = this.ms.state.pkid;
            this.Record.qtnm_cfno = 0;
            this.Record.qtnm_no = '';
            this.Record.qtnm_date = this.gs.defaultValues.today;
            this.Record.qtnm_validity = '';
            for (let rec of this.Record.qtnm_detList) {
                rec.qtnd_pkid = this.gs.getGuid();
            }
        }

    }


    // Save Data
    Save() {
        if (!this.allvalid()) {
            alert(this.ms.state.ErrorMessage);
            return;
        }
        this.findTotal2();
        this.loading = true;
        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';
        this.Record.rec_category = this.type;
        this.Record._globalvariables = this.gs.globalVariables;
        this.Record.qtnm_tot_amt = this.total_amt;
        this.Record.qtnm_tot_famt = this.total_famt;
        this.Record.qtnm_dimensions = '';
        if (this.Record.qtnm_Length != 0 && this.Record.qtnm_breadth != 0 && this.Record.qtnm_height != 0)
            this.Record.qtnm_dimensions = this.Record.qtnm_Length.toString() + "X" + this.Record.qtnm_breadth.toString() + "X" + this.Record.qtnm_height.toString();
        this.ms.Save(this.Record)
            .subscribe(response => {
                this.loading = false;
                if (this.ms.state.mode == 'ADD') {
                    this.Record.qtnm_no = response.qtnslno;
                    this.ms.state.InfoMessage = "New Quotation " + this.Record.qtnm_no + " Generated Successfully";
                } else
                    this.ms.state.InfoMessage = "Save Complete";
                this.ms.state.mode = 'EDIT';
                this.Record.rec_mode = this.ms.state.mode;
                alert(this.ms.state.InfoMessage);
                this.RefreshList();
                this.Record.qtnm_detList = response.list;
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }

    findTotal2() {
        this.Recorddet = new Mark_Qtnd();
        for (let rec of this.Record.qtnm_detList) {
            this.Recorddet = rec;
            this.Findtotal();
        }
        this.FindListTotal();
        this.NewDetRecord();
    }
    allvalid() {
        let sError: string = "";
        let bret: boolean = true;
        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';

        // if (this.gs.isBlank(this.Record.cont_name)) {
        //   bret = false;
        //   sError = " | Name Cannot be Blank";
        // }
        // if (bret) {
        //     this.Record.cont_name = this.Record.cont_name.toUpperCase().trim();
        // }

        // if (bret === false)
        // {
        //   this.ErrorMessage = sError;
        // }
        return bret;
    }

    SearchRecord(controlname: string, controlid: string, controlparentid: string) {
        if (controlid.trim().length <= 0)
            return;

        this.loading = true;
        let SearchData = {
            table: 'customeraddress',
            rowtype: this.type,
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            year_code: this.gs.globalVariables.year_code,
            add_pkid: '',
            add_parent_id: ''
        };

        SearchData.table = 'customeraddress';
        SearchData.company_code = this.gs.globalVariables.comp_code;
        SearchData.branch_code = this.gs.globalVariables.branch_code;
        SearchData.year_code = this.gs.globalVariables.year_code;
        SearchData.add_pkid = controlid;
        SearchData.add_parent_id = controlparentid;

        this.ms.state.ErrorMessage = '';
        this.gs.SearchRecord(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.ms.state.ErrorMessage = '';
                if (controlname == 'CUSTOMERADDRESS') {
                    this.Record.qtnm_to_addr1 = '';
                    this.Record.qtnm_to_addr2 = '';
                    this.Record.qtnm_to_addr3 = '';
                    this.Record.qtnm_to_addr4 = '';
                }
                if (response.customeraddress.length > 0) {

                    if (controlname == 'CUSTOMERADDRESS') {
                        this.Record.qtnm_to_addr1 = response.customeraddress[0].add_line1;
                        this.Record.qtnm_to_addr2 = response.customeraddress[0].add_line2;
                        this.Record.qtnm_to_addr3 = response.customeraddress[0].add_line3;
                        this.Record.qtnm_to_addr4 = response.customeraddress[0].add_line4;
                    }
                }
                else {
                    this.ms.state.ErrorMessage = 'Invalid Address';
                    alert(this.ms.state.ErrorMessage);
                }
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }
    Isnumeric(i: any) {

        if (i >= 0 && i <= 9) {
            return true;
        }
        else {
            return false;
        }

    }

    RefreshList() {
        if (this.ms.state.RecordList == null)
            return;
        var REC = this.ms.state.RecordList.find(rec => rec.qtnm_pkid == this.Record.qtnm_pkid);
        if (REC == null) {
            this.ms.state.RecordList.push(this.Record);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.qtnm_no = this.Record.qtnm_no;
            REC.qtnm_date = this.Record.qtnm_date;
            REC.qtnm_to_name = this.Record.qtnm_to_name;
            REC.qtnm_quot_by = this.Record.qtnm_quot_by;
            REC.qtnm_pol_name = this.Record.qtnm_pol_name;
            REC.qtnm_pod_name = this.Record.qtnm_pod_name;
            REC.qtnm_pld_name = this.Record.qtnm_pld_name;
            REC.qtnm_move_type = this.Record.qtnm_move_type;
            REC.qtnm_kgs = this.Record.qtnm_kgs;
            REC.qtnm_cbm = this.Record.qtnm_cbm;
        }
    }
    OnChange(field: string) {
        this.bChanged = true;
        if (field == 'qtnm_type')
            this.GetTermsAndConditions();
        if (field == 'qtnm_exrate')
            this.FindListTotal();
        if (field == 'qtnd_type') {
            if (this.type == "AIR") {
                if (this.Recorddet.qtnd_type == "GRWT")
                    this.Recorddet.qtnd_qty = this.Record.qtnm_kgs;
                if (this.Recorddet.qtnd_type == "CHWT")
                    this.Recorddet.qtnd_qty = this.Record.qtnm_chwt;
                if (this.Recorddet.qtnd_type == "CBM")
                    this.Recorddet.qtnd_qty = this.Record.qtnm_cbm;
            }
            this.Findtotal();
        }

    }

    OnBlur(field: string, _rec: GenRemarks = null) {

        let amt: number;
        switch (field) {
            case 'qtnm_to_name': {
                this.Record.qtnm_to_name = this.Record.qtnm_to_name.toUpperCase();
                break;
            }
            case 'qtnm_to_addr1': {
                this.Record.qtnm_to_addr1 = this.Record.qtnm_to_addr1.toUpperCase();
                break;
            }
            case 'qtnm_to_addr2': {
                this.Record.qtnm_to_addr2 = this.Record.qtnm_to_addr2.toUpperCase();
                break;
            }
            case 'qtnm_to_addr3': {
                this.Record.qtnm_to_addr3 = this.Record.qtnm_to_addr3.toUpperCase();
                break;
            }
            case 'qtnm_to_addr4': {
                this.Record.qtnm_to_addr4 = this.Record.qtnm_to_addr4.toUpperCase();
                break;
            }
            case 'qtnm_quot_by': {
                this.Record.qtnm_quot_by = this.Record.qtnm_quot_by.toUpperCase();
                break;
            }
            case 'qtnm_move_type': {
                this.Record.qtnm_move_type = this.Record.qtnm_move_type.toUpperCase();
                break;
            }
            case 'qtnm_commodity': {
                this.Record.qtnm_commodity = this.Record.qtnm_commodity.toUpperCase();
                break;
            }
            case 'qtnm_por_name': {
                this.Record.qtnm_por_name = this.Record.qtnm_por_name.toUpperCase();
                break;
            }
            case 'qtnm_pol_name': {
                this.Record.qtnm_pol_name = this.Record.qtnm_pol_name.toUpperCase();
                break;
            }
            case 'qtnm_pod_name': {
                this.Record.qtnm_pod_name = this.Record.qtnm_pod_name.toUpperCase();
                break;
            }
            case 'qtnm_pld_name': {
                this.Record.qtnm_pld_name = this.Record.qtnm_pld_name.toUpperCase();
                break;
            }
            case 'qtnm_pofd_name': {
                this.Record.qtnm_pofd_name = this.Record.qtnm_pofd_name.toUpperCase();
                break;
            }
            case 'qtnm_transtime': {
                this.Record.qtnm_transtime = this.Record.qtnm_transtime.toUpperCase();
                break;
            }
            case 'qtnm_validity': {
                this.Record.qtnm_validity = this.Record.qtnm_validity.toUpperCase();
                break;
            }
            case 'qtnm_routing': {
                this.Record.qtnm_routing = this.Record.qtnm_routing.toUpperCase();
                break;
            }
            case 'qtnm_cntr_size': {
                this.Record.qtnm_cntr_size = this.Record.qtnm_cntr_size.toUpperCase();
                break;
            }
            case 'qtnm_package': {
                this.Record.qtnm_package = this.Record.qtnm_package.toUpperCase();
                break;
            }
            case 'qtnm_pcs': {
                this.Record.qtnm_pcs = this.Record.qtnm_pcs.toUpperCase();
                break;
            }
            case 'qtnm_kgs': {
                this.Record.qtnm_kgs = this.gs.roundNumber(this.Record.qtnm_kgs, 3);
                break;
            }
            case 'qtnm_chwt': {
                this.Record.qtnm_chwt = this.gs.roundNumber(this.Record.qtnm_chwt, 3);
                break;
            }
            case 'qtnm_cbm': {
                this.Record.qtnm_cbm = this.gs.roundNumber(this.Record.qtnm_cbm, 3);
                break;
            }
            case 'qtnm_exrate': {
                this.Record.qtnm_exrate = this.gs.roundNumber(this.Record.qtnm_exrate, 3);
                break;
            }
            case 'qtnd_qty': {
                this.Recorddet.qtnd_qty = this.gs.roundNumber(this.Recorddet.qtnd_qty, 3);
                this.Findtotal();
                break;
            }
            case 'qtnd_rate': {
                this.Recorddet.qtnd_rate = this.gs.roundNumber(this.Recorddet.qtnd_rate, 2);
                this.Findtotal();
                break;
            }
            case 'qtnd_exrate': {
                this.Recorddet.qtnd_exrate = this.gs.roundNumber(this.Recorddet.qtnd_exrate, 2);
                this.Findtotal();
                break;
            }
            case 'qtnm_remarks': {
                this.Record.qtnm_remarks = this.Record.qtnm_remarks.toUpperCase();
                break;
            }
            case 'qtnm_incoterm': {
                this.Record.qtnm_incoterm = this.Record.qtnm_incoterm.toUpperCase();
                break;
            }
            case 'qtnm_dimensions': {
                this.Record.qtnm_dimensions = this.Record.qtnm_dimensions.toUpperCase();
                break;
            }
            case 'qtnm_dim_unit': {
                this.Record.qtnm_dim_unit = this.Record.qtnm_dim_unit.toUpperCase();
                break;
            }
            case 'qtnm_Length': {
                this.Record.qtnm_Length = this.gs.roundNumber(this.Record.qtnm_Length, 0);
                this.FindCBM();
                break;
            }
            case 'qtnm_breadth': {
                this.Record.qtnm_breadth = this.gs.roundNumber(this.Record.qtnm_breadth, 0);
                this.FindCBM();
                break;
            }
            case 'qtnm_height': {
                this.Record.qtnm_height = this.gs.roundNumber(this.Record.qtnm_height, 2);
                this.FindCBM();
                break;
            }

        }

        if (field == 'qtnd_remarks') {
            this.Recorddet.qtnd_remarks = this.Recorddet.qtnd_remarks.toUpperCase();
        }
        if (field == 'qtnd_acc_name') {
            this.Recorddet.qtnd_acc_name = this.Recorddet.qtnd_acc_name.toUpperCase();
        }
        if (field == 'qtnd_routing') {
            this.Recorddet.qtnd_routing = this.Recorddet.qtnd_routing.toUpperCase();
        }
        if (field == 'qtnd_transitdays') {
            this.Recorddet.qtnd_transitdays = this.Recorddet.qtnd_transitdays.toUpperCase();
        }
        if (field == 'qtnd_frequency') {
            this.Recorddet.qtnd_frequency = this.Recorddet.qtnd_frequency.toUpperCase();
        }
    }
    OnFocus(field: string) {
        this.bChanged = false;
    }


    AddRow(_type: string) {
        if (_type == "REMARK") {
            this.NewRemarkRecord();
        } else {
            this.NewTermRecord();
        }
    }

    RemoveRow(_id: string, _type: string) {

        if (_type == "REMARK") {
            this.Record.qtnm_remList.splice(this.Record.qtnm_remList.findIndex(rec => rec.gr_uid == _id), 1);
            if (this.Record.qtnm_remList.length == 0)
                this.NewRemarkRecord();
        } else {
            this.TermList.splice(this.TermList.findIndex(rec => rec.qtnm_pkid == _id), 1);
            if (this.TermList.length == 0)
                this.NewTermRecord();
        }
    }

    NewRemarkRecord() {
        let _Rec: GenRemarks = new GenRemarks;
        _Rec.gr_uid = this.gs.getGuid();
        _Rec.gr_pkid = this.ms.state.pkid;
        _Rec.gr_type = 'QUOTATION';
        _Rec.gr_subtype = this.Record.qtnm_type;
        _Rec.gr_remarks = '';
        this.Record.qtnm_remList.push(_Rec);
    }
    NewTermRecord() {
        let _Rec: Mark_Qtnm = new Mark_Qtnm;
        _Rec.qtnm_pkid = this.gs.getGuid();
        _Rec.qtnm_remarks = '';
        this.TermList.push(_Rec);
    }
    Close() {
        this.ActionHandler('LIST','');
        this.gs.ClosePage('home');
    }

    open(content: any) {
        this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
    }

    RemoveList(event: any) {
        if (event.selected) {
            this.Record.qtnm_detList.splice(this.Record.qtnm_detList.findIndex(rec => rec.qtnd_pkid == event.id), 1);
            this.NewDetRecord();
        }
    }

    FindListTotal() {
        let _det_tot_famt: number = 0;
        this.total_amt = 0;
        this.Record.qtnm_detList.forEach(rec => {
            this.total_amt += rec.qtnd_total;
            _det_tot_famt += rec.qtnd_ftotal;
        });
        this.total_amt = this.gs.roundNumber(this.total_amt, 2);
        _det_tot_famt = this.gs.roundNumber(_det_tot_famt, 2);

        if (this.Record.qtnm_exrate <= 0)
            this.Record.qtnm_exrate = 1;
        this.total_famt = this.total_amt / this.Record.qtnm_exrate;
        this.total_famt = this.gs.roundNumber(this.total_famt, 2);

        this.Record.qtnm_round_off = _det_tot_famt - this.total_famt;

        this.str_total_amt = '';
        if (this.total_amt != 0 && this.Record.qtnm_curr_code != 'INR')
            this.str_total_amt = this.total_amt.toString() + ' (' + this.Record.qtnm_curr_code + ' ' + this.total_famt + ')';
        if (this.total_amt != 0 && this.Record.qtnm_curr_code == 'INR')
            this.str_total_amt = this.total_amt.toString();

    }

    AddRecord() {
        let sError: string = "";
        let bret: boolean = true;
        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';

        if (this.Recorddet.qtnd_acc_name == '') {
            bret = false;
            sError += " | Invalid Description";
        }

        if (this.Recorddet.qtnd_curr_id == '') {
            bret = false;
            sError += " | Invalid Currency";
        }


        if (this.Recorddet.qtnd_qty <= 0) {
            bret = false;
            sError += " | Invalid Qty";
        }

        // if (this.Recorddet.qtnd_rate <= 0) {
        //     bret = false;
        //     sError += " | Invalid Rate";
        // }

        if (this.Recorddet.qtnd_exrate <= 0) {
            bret = false;
            sError += " | Invalid Ex.Rate";
        }

        // if (this.Recorddet.qtnd_total <= 0) {
        //     bret = false;
        //     sError += " | Invalid Total Amount";
        // }

        if (this.Recorddet.qtnd_curr_code == 'INR') {

            if (this.Recorddet.qtnd_exrate != 1) {
                bret = false;
                sError += " | Invalid Ex.Rate or Currency";
            }
        }

        if (this.Recorddet.qtnd_exrate == 1 && this.Recorddet.qtnd_curr_id != '') {
            if (this.Recorddet.qtnd_curr_code != 'INR') {
                bret = false;
                sError += " | Invalid Currency or Ex.Rate";
            }
        }

        if (bret === false) {
            alert(sError);
            return;
        }

        if (this.QtnCategoryList != null) {
            var REC = this.QtnCategoryList.find(rec => rec.param_pkid == this.Recorddet.qtnd_category_id);
            if (REC != null) {
                this.Recorddet.qtnd_category = REC.param_name;
            }
        }
        this.Findtotal();
        if (this.detailMode == "ADD") {
            this.Record.qtnm_detList.push(this.Recorddet);
        } else {
            var REC2 = this.Record.qtnm_detList.find(rec => rec.qtnd_pkid == this.Recorddet.qtnd_pkid);
            if (REC2 != null) {
                REC2.qtnd_acc_id = this.Recorddet.qtnd_acc_id;
                REC2.qtnd_acc_code = this.Recorddet.qtnd_acc_code;
                REC2.qtnd_acc_name = this.Recorddet.qtnd_acc_name;
                REC2.qtnd_qty = this.Recorddet.qtnd_qty;
                REC2.qtnd_rate = this.Recorddet.qtnd_rate;
                REC2.qtnd_amt = this.Recorddet.qtnd_amt;
                REC2.qtnd_total = this.Recorddet.qtnd_total;
                REC2.qtnd_ftotal = this.Recorddet.qtnd_ftotal;
                REC2.qtnd_remarks = this.Recorddet.qtnd_remarks;
                REC2.qtnd_type = this.Recorddet.qtnd_type;
                REC2.qtnd_cntr_type_id = this.Recorddet.qtnd_cntr_type_id;
                REC2.qtnd_cntr_type_code = this.Recorddet.qtnd_cntr_type_code;
                REC2.qtnd_curr_id = this.Recorddet.qtnd_curr_id;
                REC2.qtnd_curr_code = this.Recorddet.qtnd_curr_code;
                REC2.qtnd_category = this.Recorddet.qtnd_category;
                REC2.qtnd_category_id = this.Recorddet.qtnd_category_id;
                REC2.qtnd_exrate = this.Recorddet.qtnd_exrate;
                REC2.qtnd_carrier_id = this.Recorddet.qtnd_carrier_id;
                REC2.qtnd_carrier_code = this.Recorddet.qtnd_carrier_code;
                REC2.qtnd_carrier_name = this.Recorddet.qtnd_carrier_name;
                REC2.qtnd_frequency = this.Recorddet.qtnd_frequency;
                REC2.qtnd_routing = this.Recorddet.qtnd_routing;
                REC2.qtnd_transitdays = this.Recorddet.qtnd_transitdays;
            }
        }
        this.FindListTotal()
        this.isPrevDetails = true;
        this.NewDetRecord();
    }

    Findtotal() {
        let amt: number;
        let totamt: number;
        let ftotamt: number;

        amt = this.Recorddet.qtnd_qty * this.Recorddet.qtnd_rate;
        amt = this.gs.roundNumber(amt, 2);

        totamt = amt * this.Recorddet.qtnd_exrate;
        totamt = this.gs.roundNumber(totamt, 2);

        if (this.Record.qtnm_curr_code == this.Recorddet.qtnd_curr_code) {
            ftotamt = amt;
        } else {

            if (this.Record.qtnm_exrate < 1)
                this.Record.qtnm_exrate = 1;
            ftotamt = totamt / this.Record.qtnm_exrate;
            ftotamt = this.gs.roundNumber(ftotamt, 5);
        }

        this.Recorddet.qtnd_amt = amt;
        this.Recorddet.qtnd_total = totamt;
        this.Recorddet.qtnd_ftotal = ftotamt;
    }


    GetTermsAndConditions() {
        if (this.gs.isBlank(this.Record.qtnm_type))
            return;

        this.TermList = new Array<Mark_Qtnm>();
        for (let rec of this.FullTermList.filter(rec => rec.qtnm_type == this.Record.qtnm_type)) {
            this.TermList.push(rec);
        }

        if (this.gs.isBlank(this.TermList))
            this.TermList = new Array<Mark_Qtnm>();
        if (this.TermList.length == 0)
            this.NewTermRecord();
    }

    SaveTerms() {

        let _saveData: SaveTermsData = new SaveTermsData;
        _saveData.qtnm_termList = this.TermList;
        _saveData.type = this.Record.qtnm_type;
        _saveData._globalvariables = this.gs.globalVariables;
        this.loading = true;
        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';
        this.ms.SaveTerms(_saveData)
            .subscribe(response => {
                this.loading = false;
                this.ms.state.InfoMessage = "Save Complete";
                alert(this.ms.state.InfoMessage);
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });

    }

    PrintQuotation(_type: string, mailsent: any) {
        this.loading = true;
        let SearchData = {
            pkid: this.Record.qtnm_pkid,
            type: _type,
            format: this.print_format,
            report_folder: this.gs.globalVariables.report_folder,
            comp_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            user_name: this.gs.globalVariables.user_name
        };

        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';
        this.ms.PrintQuotation(SearchData)
            .subscribe(response => {
                this.loading = false;
                if (_type == 'PRINT') {
                    this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
                }
                else if (_type == 'MAIL') {
                    this.AttachList = new Array<any>();
                    this.AttachList.push({ filename: response.filename, filetype: response.filetype, filedisplayname: response.filedisplayname, filesize: response.filesize });
                    this.sSubject = response.subject;
                    this.sMsg = response.message;
                    this.sTo_ids = response.toids;
                    this.open(mailsent);
                }
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }


    CopyQuotation(_id: string, _qtnos: string) {
        if (!confirm("Copy Quotation " + _qtnos)) {
            return;
        }
        this.ActionHandler('ADD', '');
        this.GetRecord(_id);
    }

    EditRecord(_rec: Mark_Qtnd) {
        this.detailMode = "EDIT";
        this.Recorddet = new Mark_Qtnd();
        this.Recorddet.qtnd_pkid = _rec.qtnd_pkid;
        this.Recorddet.qtnd_parent_id = this.ms.state.pkid;
        this.Recorddet.qtnd_acc_id = _rec.qtnd_acc_id;
        this.Recorddet.qtnd_acc_code = _rec.qtnd_acc_code;
        this.Recorddet.qtnd_acc_name = _rec.qtnd_acc_name;
        this.Recorddet.qtnd_qty = _rec.qtnd_qty;
        this.Recorddet.qtnd_rate = _rec.qtnd_rate;
        this.Recorddet.qtnd_amt = _rec.qtnd_amt;
        this.Recorddet.qtnd_total = _rec.qtnd_total;
        this.Recorddet.qtnd_ftotal = _rec.qtnd_ftotal;
        this.Recorddet.qtnd_remarks = _rec.qtnd_remarks;
        this.Recorddet.qtnd_type = _rec.qtnd_type;
        this.Recorddet.qtnd_cntr_type_id = _rec.qtnd_cntr_type_id;
        this.Recorddet.qtnd_cntr_type_code = _rec.qtnd_cntr_type_code;
        this.Recorddet.qtnd_curr_id = _rec.qtnd_curr_id;
        this.Recorddet.qtnd_curr_code = _rec.qtnd_curr_code;
        this.Recorddet.qtnd_category = _rec.qtnd_category;
        this.Recorddet.qtnd_category_id = _rec.qtnd_category_id;
        this.Recorddet.qtnd_exrate = _rec.qtnd_exrate;

        this.Recorddet.qtnd_carrier_id = _rec.qtnd_carrier_id;
        this.Recorddet.qtnd_carrier_code = _rec.qtnd_carrier_code;
        this.Recorddet.qtnd_carrier_name = _rec.qtnd_carrier_name;
        this.Recorddet.qtnd_frequency = _rec.qtnd_frequency;
        this.Recorddet.qtnd_routing = _rec.qtnd_routing;
        this.Recorddet.qtnd_transitdays = _rec.qtnd_transitdays;

    }
    FindCBM() {
        let cbm: number;
        if (this.bChanged) {
            cbm = this.Record.qtnm_Length * this.Record.qtnm_breadth * this.Record.qtnm_height;
            cbm = this.gs.roundNumber(cbm, 3);
            this.Record.qtnm_cbm = cbm;
        }
    }
}
