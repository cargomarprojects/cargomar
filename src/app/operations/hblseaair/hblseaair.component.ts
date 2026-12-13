import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Hblm } from '../models/hbl';
import { HblService } from '../services/hbl.service';
import { SearchTable } from '../../shared/models/searchtable';
import { Param } from '../../master/models/param';
import { WarningAlertComponent } from '../../shared/warningalert/warningalert.component';
import { HblBillRemarksComponent } from '../../shared/hblbillremarks/hblbillremarks.component';
@Component({
    selector: 'app-hblseaair',
    templateUrl: './hblseaair.component.html',
    providers: [HblService]
})
export class HblSeaAirComponent {
    // Local Variables 
    title = 'HBL MASTER';
    @ViewChild('WarnMsg') private _WarnMsg: WarningAlertComponent;
    @ViewChild('billremarks') private _billremarks: HblBillRemarksComponent;
    @Input() menuid: string = '';
    @Input() type: string = '';

    @Input() isModalWindow: string = 'N';
    @Input() master_id: string = '';
    @Input() master_bkslno: string = '';
    @Input() master_bkno: string = '';
    @Input() master_no: string = '';
    @Input() house_id: string = '';
    @Output() callbackevent = new EventEmitter<any>();

    InitCompleted: boolean = false;
    menu_record: any;
    modal: any;
    buysell_record: any;
    bAdmin = false;
    bPrint = false;

    selectedRowIndex = 0;

    bDocs = false;
    bBilling = false;
    bJobIncome = false;
    bbuysellrate = false;
    currentPage = 'ROOTPAGE';
    // disableBookslno = false;

    btnbltiltle = 'House BL';
    masterexist = false;
    jobexist = false;
    disableSave = true;
    loading = false;
    currentTab = 'LIST';
    JobTab = 'LIST';

    hbl_no = "";
    searchby = "";
    searchstring = '';
    jobtype = 'BOTH';
    carriertype = 'SEA CARRIER';

    page_count = 0;
    page_current = 0;
    page_rows = 0;
    page_rowcount = 0;

    To_ids: string = '';
    mSubject: string = '';
    mMsg: string = '';
    sHtml: string = '';
    AttachList: any[] = [];

    CrLimitType = 'SI SEA EXPORT';
    unlockcustomername = '';
    unlockparentid = '';
    old_shipper_id = '';
    old_billto_id = '';
    old_consignee_id = '';


    bCreditLimit: boolean = false;

    invokefromRpt: boolean = false;

    showalert = false;

    CrList: any[];

    sub: any;
    urlid: string;

    ErrorMessage = "";
    InfoMessage = "";

    sImp_ID = "";
    sExp_ID = "";

    mode = '';
    pkid = '';
    invoke_se_type = 'HBL';

    shptstagetype: string = "SHPT.STAGE";
    shipmentstage = "NA";
    ShipmentStageList: any[] = [];

    // Array For Displaying List
    RecordList: Hblm[] = [];
    // Single Record for add/edit/view details
    Record: Hblm = new Hblm;

    SblList: Param[] = [];
    //JobTypeList: any[] = [];

    // Shipper
    BILLTORECORD: SearchTable = new SearchTable();
    EXPRECORD: SearchTable = new SearchTable();
    EXPADDRECORD: SearchTable = new SearchTable();
    AGENTRECORD: SearchTable = new SearchTable();
    AGENTADDRECORD: SearchTable = new SearchTable();
    SEACARRIERRECORD: SearchTable = new SearchTable();
    SALESMANRECORD: SearchTable = new SearchTable();
    IMPRECORD: SearchTable = new SearchTable();
    IMPADDRECORD: SearchTable = new SearchTable();
    LOCATIONRECORD: SearchTable = new SearchTable();
    COLOADERRECORD: SearchTable = new SearchTable();

    constructor(
        private modalService: NgbModal,
        private mainService: HblService,
        private route: ActivatedRoute,
        private gs: GlobalService
    ) {
        this.page_count = 0;
        this.page_rows = 10;
        this.page_current = 0;
        this.invokefromRpt = false;
        // URL Query Parameter 
        this.sub = this.route.queryParams.subscribe(params => {
            if (params["parameter"] != "") {
                //this.InitCompleted = true;
                var options = JSON.parse(params["parameter"]);
                this.menuid = options.menuid;
                this.type = options.type;
                if (!gs.isBlank(options.pkid)) {
                    this.invokefromRpt = true;
                    this.house_id = options.pkid;
                }
                //this.InitComponent();
            }
        });
    }

    // Init Will be called After executing Constructor
    ngOnInit() {

        if (this.isModalWindow == "Y" || this.invokefromRpt) {  //modal change
            this.InitComponent();
            this.page_rows = 5;
            if (this.gs.isBlank(this.house_id))
                this.ActionHandler('ADD', '');
            else
                this.ActionHandler('EDIT', this.house_id)
        }
        else {
            if (!this.InitCompleted) {
                this.InitCompleted = true; //modal change
                this.InitComponent();
            }
        }
    }

    InitComponent() {
        this.searchby = "ALL";
        this.bBilling = false;
        this.bJobIncome = false;
        this.bbuysellrate = false;
        this.bDocs = false;
        this.hbl_no = "";
        let billrecord: any;
        let incomerecord: any;

        billrecord = this.gs.getMenu('ARINVOICE');
        if (billrecord)
            this.bBilling = true;

        if (this.type.toString() == "SEA EXPORT") {
            incomerecord = this.gs.getMenu('SE-JOBINCOME');
            if (incomerecord)
                this.bJobIncome = true;

            this.buysell_record = this.gs.getMenu('SE-BUYSELL-RATE');
            if (this.buysell_record) {
                if (this.buysell_record.rights_add || this.buysell_record.rights_view)
                    this.bbuysellrate = true;
            }
            this.CrLimitType = "SI SEA EXPORT";
        }

        if (this.type.toString() == "AIR EXPORT") {
            incomerecord = this.gs.getMenu('AE-JOBINCOME');
            if (incomerecord)
                this.bJobIncome = true;

            this.buysell_record = this.gs.getMenu('AE-BUYSELL-RATE');
            if (this.buysell_record) {
                if (this.buysell_record.rights_add || this.buysell_record.rights_view)
                    this.bbuysellrate = true;
            }
            this.CrLimitType = "SI AIR EXPORT";
        }

        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record) {
            this.title = this.menu_record.menu_name;
            if (this.menu_record.rights_admin)
                this.bAdmin = true;
            if (this.menu_record.rights_docs)
                this.bDocs = true;

            this.bPrint = this.menu_record.rights_print;
        }



        if (this.type.toString() == "SEA EXPORT") {
            this.carriertype = "SEA CARRIER";
            this.btnbltiltle = "House BL";
        }
        else {
            this.carriertype = "AIR CARRIER";
            this.btnbltiltle = "HAWB";
        }
        this.InitLov();
        this.LoadCombo();
        this.currentPage = 'ROOTPAGE';
        this.currentTab = 'LIST';
    }

    // Destroy Will be called when this component is closed
    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    LoadCombo() {

        //this.JobTypeList = [{ "name": "BOTH" }, { "name": "CLEARING" }, { "name": "FORWARDING" }];

        this.loading = true;
        let SearchData = {
            type: this.type,
            comp_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code
        };

        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.mainService.LoadDefault(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.ShipmentStageList = response.stagelist;
                if (this.isModalWindow == "N" && !this.invokefromRpt)
                    this.List("NEW");
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });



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


        this.EXPRECORD = new SearchTable();
        this.EXPRECORD.controlname = "SHIPPER";
        this.EXPRECORD.displaycolumn = "CODE";
        this.EXPRECORD.type = "CUSTOMER";
        this.EXPRECORD.where = " CUST_IS_SHIPPER = 'Y' ";
        this.EXPRECORD.id = "";
        this.EXPRECORD.code = "";
        this.EXPRECORD.name = "";

        this.EXPADDRECORD = new SearchTable();
        this.EXPADDRECORD.controlname = "SHIPPERADDRESS";
        this.EXPADDRECORD.displaycolumn = "CODE";
        this.EXPADDRECORD.type = "CUSTOMERADDRESS";
        this.EXPADDRECORD.id = "";
        this.EXPADDRECORD.code = "";
        this.EXPADDRECORD.name = "";
        this.EXPADDRECORD.parentid = "";

        this.AGENTRECORD = new SearchTable();
        this.AGENTRECORD.controlname = "AGENT";
        this.AGENTRECORD.displaycolumn = "CODE";
        this.AGENTRECORD.type = "CUSTOMER";
        this.AGENTRECORD.where = " CUST_IS_AGENT = 'Y' ";
        this.AGENTRECORD.id = "";
        this.AGENTRECORD.code = "";
        this.AGENTRECORD.name = "";

        this.AGENTADDRECORD = new SearchTable();
        this.AGENTADDRECORD.controlname = "AGENTADDRESS";
        this.AGENTADDRECORD.displaycolumn = "CODE";
        this.AGENTADDRECORD.type = "CUSTOMERADDRESS";
        this.AGENTADDRECORD.id = "";
        this.AGENTADDRECORD.code = "";
        this.AGENTADDRECORD.name = "";
        this.AGENTADDRECORD.parentid = "";

        this.SEACARRIERRECORD = new SearchTable();
        this.SEACARRIERRECORD.controlname = "SEACARRIER";
        this.SEACARRIERRECORD.displaycolumn = "NAME";
        this.SEACARRIERRECORD.type = this.carriertype;
        this.SEACARRIERRECORD.id = "";
        this.SEACARRIERRECORD.code = "";
        this.SEACARRIERRECORD.name = "";

        this.SALESMANRECORD = new SearchTable();
        this.SALESMANRECORD.controlname = "SALESMAN";
        this.SALESMANRECORD.displaycolumn = "CODE";
        this.SALESMANRECORD.type = "SALESMAN";
        this.SALESMANRECORD.id = "";
        this.SALESMANRECORD.code = "";
        this.SALESMANRECORD.name = "";

        this.IMPRECORD = new SearchTable();
        this.IMPRECORD.controlname = "CONSIGNEE";
        this.IMPRECORD.displaycolumn = "CODE";
        this.IMPRECORD.type = "CUSTOMER";
        this.IMPRECORD.where = " CUST_IS_CONSIGNEE = 'Y' ";
        this.IMPRECORD.id = "";
        this.IMPRECORD.code = "";
        this.IMPRECORD.name = "";
        this.IMPRECORD.parentid = "";

        this.IMPADDRECORD = new SearchTable();
        this.IMPADDRECORD.controlname = "CONSIGNEEADDRESS";
        this.IMPADDRECORD.displaycolumn = "CODE";
        this.IMPADDRECORD.type = "CUSTOMERADDRESS";
        this.IMPADDRECORD.id = "";
        this.IMPADDRECORD.code = "";
        this.IMPADDRECORD.name = "";
        this.IMPADDRECORD.parentid = "";


        this.LOCATIONRECORD = new SearchTable();
        this.LOCATIONRECORD.controlname = "LOCATION";
        this.LOCATIONRECORD.displaycolumn = "NAME";
        this.LOCATIONRECORD.type = "CITY";
        this.LOCATIONRECORD.id = "";
        this.LOCATIONRECORD.code = "";
        this.LOCATIONRECORD.name = "";

        this.COLOADERRECORD = new SearchTable();
        this.COLOADERRECORD.controlname = "COLOADER";
        this.COLOADERRECORD.displaycolumn = "CODE";
        this.COLOADERRECORD.type = "CUSTOMER";
        this.COLOADERRECORD.id = "";
        this.COLOADERRECORD.code = "";
        this.COLOADERRECORD.name = "";
    }

    LovSelected(_Record: SearchTable) {
        let bchange: boolean = false;

        if (_Record.controlname == "SHIPPER") {

            bchange = false;
            if (this.Record.hbl_exp_id != _Record.id)
                bchange = true;

            this.Record.hbl_exp_id = _Record.id;
            this.Record.hbl_exp_code = _Record.code;
            this.Record.hbl_exp_name = _Record.name;

            if (bchange) {
                this.EXPADDRECORD = new SearchTable();
                this.EXPADDRECORD.controlname = "SHIPPERADDRESS";
                this.EXPADDRECORD.displaycolumn = "CODE";
                this.EXPADDRECORD.type = "CUSTOMERADDRESS";
                this.EXPADDRECORD.id = "";
                this.EXPADDRECORD.code = "";
                this.EXPADDRECORD.name = "";
                this.EXPADDRECORD.parentid = this.Record.hbl_exp_id;
                this.Record.hbl_exp_br_addr = "";
            }
        }
        else if (_Record.controlname == "SHIPPERADDRESS") {
            this.Record.hbl_exp_br_id = _Record.id;
            this.Record.hbl_exp_br_no = _Record.code;
            this.Record.hbl_exp_br_addr = this.GetBrAddress(_Record.name).address;
        }
        else if (_Record.controlname == "BILLTO") {
            this.Record.hbl_billto_id = _Record.id;
            this.Record.hbl_billto_code = _Record.code;
            this.Record.hbl_billto_name = _Record.name;
        }
        else if (_Record.controlname == "AGENT") {

            bchange = false;
            if (this.Record.hbl_agent_id != _Record.id)
                bchange = true;

            this.Record.hbl_agent_id = _Record.id;
            this.Record.hbl_agent_code = _Record.code;
            this.Record.hbl_agent_name = _Record.name;

            if (bchange) {
                this.AGENTADDRECORD = new SearchTable();
                this.AGENTADDRECORD.controlname = "AGENTADDRESS";
                this.AGENTADDRECORD.displaycolumn = "CODE";
                this.AGENTADDRECORD.type = "CUSTOMERADDRESS";
                this.AGENTADDRECORD.id = "";
                this.AGENTADDRECORD.code = "";
                this.AGENTADDRECORD.name = "";
                this.AGENTADDRECORD.parentid = this.Record.hbl_agent_id;
                this.Record.hbl_agent_br_addr = "";
            }

        } else if (_Record.controlname == "AGENTADDRESS") {
            this.Record.hbl_agent_br_id = _Record.id;
            this.Record.hbl_agent_br_no = _Record.code;
            this.Record.hbl_agent_br_addr = this.GetBrAddress(_Record.name).address;
        }
        else if (_Record.controlname == "SEACARRIER") {
            this.Record.hbl_carrier_id = _Record.id;
            this.Record.hbl_carrier_code = _Record.code;
            this.Record.hbl_carrier_name = _Record.name;
        }
        else if (_Record.controlname == "SALESMAN") {
            this.Record.hbl_salesman_id = _Record.id;
            this.Record.hbl_salesman_code = _Record.code;
            this.Record.hbl_salesman_name = _Record.name;
        }
        else if (_Record.controlname == "CONSIGNEE") {

            bchange = false;
            if (this.Record.hbl_imp_id != _Record.id)
                bchange = true;

            this.Record.hbl_imp_id = _Record.id;
            this.Record.hbl_imp_code = _Record.code;
            this.Record.hbl_imp_name = _Record.name;
            this.Record.hbl_consignee_is_foreigner = false;
            if (_Record.col3 == "Y")
                this.Record.hbl_consignee_is_foreigner = true;

            if (bchange) {
                this.IMPADDRECORD = new SearchTable();
                this.IMPADDRECORD.controlname = "CONSIGNEEADDRESS";
                this.IMPADDRECORD.displaycolumn = "CODE";
                this.IMPADDRECORD.type = "CUSTOMERADDRESS";
                this.IMPADDRECORD.id = "";
                this.IMPADDRECORD.code = "";
                this.IMPADDRECORD.name = "";
                this.IMPADDRECORD.parentid = this.Record.hbl_imp_id;
                this.Record.hbl_imp_br_addr = "";
            }
        }
        else if (_Record.controlname == "CONSIGNEEADDRESS") {
            this.Record.hbl_imp_br_id = _Record.id;
            this.Record.hbl_imp_br_no = _Record.code;
            this.Record.hbl_imp_br_addr = this.GetBrAddress(_Record.name).address;
        }
        else if (_Record.controlname == "LOCATION") {
            this.Record.hbl_location_id = _Record.id;
            this.Record.hbl_location_code = _Record.code;
            this.Record.hbl_location_name = _Record.name;
        } else if (_Record.controlname == "COLOADER") {
            this.Record.hbl_coloader_id = _Record.id;
            this.Record.hbl_coloader_code = _Record.code;
            this.Record.hbl_coloader_name = _Record.name;
        }
    }

    //function for handling LIST/NEW/EDIT Buttons
    ActionHandler(action: string, id: string) {
        this.ErrorMessage = '';
        this.InfoMessage = '';
        if (action == 'LIST') {
            this.mode = '';
            this.pkid = '';
            this.currentTab = 'LIST';
        }
        else if (action === 'ADD') {
            this.currentTab = 'DETAILS';
            this.mode = 'ADD';
            this.ResetControls();
            this.NewRecord();
        }
        else if (action === 'EDIT') {
            this.currentTab = 'DETAILS';
            this.pkid = id;
            this.mode = 'EDIT';
            this.ResetControls();
            this.GetRecord(id);
        }
    }

    ResetControls() {
        this.disableSave = true;
        if (!this.menu_record)
            return;

        if (this.menu_record.rights_admin)
            this.disableSave = false;
        if (this.mode == "ADD" && this.menu_record.rights_add)
            this.disableSave = false;
        if (this.mode == "EDIT" && this.menu_record.rights_edit)
            this.disableSave = false;

        if (this.mode == "ADD" && this.gs.globalVariables.year_closed == "Y")
            this._WarnMsg.show("Financial Year (" + this.gs.globalVariables.year_name + ") closed. No Changes allowed.");

        return this.disableSave;
    }

    // Query List Data
    List(_type: string) {

        if (this.shipmentstage == "NA" || this.shipmentstage == "PENDING")
            this.shptstagetype = "SHPT.STAGE";

        this.loading = true;
        let SearchData = {
            type: _type,
            rowtype: this.type,
            searchby: this.searchby,
            searchstring: this.searchstring.toUpperCase(),
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            year_code: this.gs.globalVariables.year_code,
            page_count: this.page_count,
            page_current: this.page_current,
            page_rows: this.page_rows,
            page_rowcount: this.page_rowcount,
            from_date: this.gs.globalData.hbl_fromdate,
            to_date: this.gs.globalData.hbl_todate,
            showbuysell: this.bbuysellrate ? "Y" : "N",
            hide_ho_entries: this.gs.globalVariables.hide_ho_entries,
            report_folder: this.gs.globalVariables.report_folder,
            shipmentstage: this.shipmentstage,
            shptstagetype: this.shptstagetype
        };

        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.mainService.List(SearchData)
            .subscribe(response => {
                this.loading = false;
                if (_type == 'EXCEL')
                    this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
                else {
                    this.RecordList = response.list;
                    this.page_count = response.page_count;
                    this.page_current = response.page_current;
                    this.page_rowcount = response.page_rowcount;
                }
            }, error => {
                this.loading = false;
                this.ErrorMessage = this.gs.getError(error);
                alert(this.ErrorMessage);
            });
    }

    NewRecord() {
        // this.disableBookslno = false;

        this.old_shipper_id = '';
        this.old_billto_id = '';
        this.old_consignee_id = '';

        this.hbl_no = "";
        this.sExp_ID = "";
        this.sImp_ID = "";
        this.pkid = this.gs.getGuid();
        this.Record = new Hblm();
        this.Record.hbl_pkid = this.pkid;
        this.Record.hbl_no = null;

        this.Record.hbl_exp_id = '';
        this.Record.hbl_exp_code = '';
        this.Record.hbl_exp_name = '';
        this.Record.hbl_exp_br_id = '';
        this.Record.hbl_exp_br_no = '';
        this.Record.hbl_exp_br_addr = '';
        this.Record.hbl_agent_id = '';
        this.Record.hbl_agent_code = '';
        this.Record.hbl_agent_name = '';
        this.Record.hbl_agent_br_id = '';
        this.Record.hbl_agent_br_no = '';
        this.Record.hbl_agent_br_addr = '';
        this.Record.hbl_carrier_id = '';
        this.Record.hbl_carrier_code = '';
        this.Record.hbl_carrier_name = '';
        this.Record.hbl_imp_id = '';
        this.Record.hbl_imp_code = '';
        this.Record.hbl_imp_name = '';
        this.Record.hbl_imp_br_id = '';
        this.Record.hbl_imp_br_no = '';
        this.Record.hbl_imp_br_addr = '';
        this.Record.hbl_consignee_is_foreigner = false;

        this.Record.hbl_billto_id = '';
        this.Record.hbl_billto_code = '';
        this.Record.hbl_billto_name = '';


        if (this.type == "SEA EXPORT")
            this.Record.hbl_nature = 'FCL/FCL';
        else
            this.Record.hbl_nature = '';
        this.Record.hbl_terms = 'EX-WORK';
        this.Record.hbl_coloading = 'NA';
        this.Record.hbl_acd_status = 'NA';
        this.Record.hbl_ddc_status = 'NA';
        this.Record.hbl_switch_bl = 'NA';
        this.Record.hbl_sample = 'NA';
        this.Record.hbl_ddp = 'NA';
        this.Record.hbl_ddu = 'NA';
        this.Record.hbl_ex_works = 'NA';
        this.Record.hbl_profit = 0;
        this.Record.hbl_salesman_id = '';
        this.Record.hbl_salesman_code = '';
        this.Record.hbl_salesman_name = '';

        this.Record.hbl_nomination = '';

        this.Record.hbl_unlockid = '';

        this.Record.hbl_location_id = '';
        this.Record.hbl_location_code = '';
        this.Record.hbl_location_name = '';
        this.Record.hbl_remarks = '';
        this.Record.hbl_direct_bl = 'NA';
        this.Record.hbl_mbl_id = this.master_id;
        this.Record.hbl_mbl_no = this.master_no;
        this.Record.hbl_mbl_bookslno = this.master_bkslno;
        this.Record.hbl_mbl_bookno = this.master_bkno;
        this.Record.hbl_bl_no = '';
        this.Record.hbl_date = '';
        this.Record.hbl_commodity = '';
        this.Record.hbl_coloader_id = '';
        this.Record.hbl_coloader_code = '';
        this.Record.hbl_coloader_name = '';
        this.Record.lock_record = false;
        this.Record.hbl_released_date = '';
        this.Record.hbl_cf_date = this.gs.defaultValues.today;
        this.Record.hbl_old_exp_id = '';
        this.Record.hbl_old_imp_id = '';
        this.Record.hbl_fcr_no = '';
        this.Record.hbl_blno_generated = 'N';
        this.Record.hbl_bl_type = '';
        this.Record.hbl_sbl_desc = 'NEW';
        this.InitLov();
        this.Record.rec_mode = this.mode;
        if (this.mode == 'ADD' && this.isModalWindow == "Y")
            this.GetMasterData(this.master_id);
    }

    GetMasterData(Id: string) {
        this.loading = true;
        let SearchData = {
            pkid: Id,
        };

        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.mainService.GetMasterData(SearchData)
            .subscribe(response => {
                this.loading = false;
                let _Rec: Hblm;
                _Rec = response.record;

                this.Record.hbl_carrier_id = _Rec.hbl_carrier_id;
                this.Record.hbl_carrier_code = _Rec.hbl_carrier_code;
                this.Record.hbl_carrier_name = _Rec.hbl_carrier_name;
                this.Record.hbl_agent_id = _Rec.hbl_agent_id;
                this.Record.hbl_agent_code = _Rec.hbl_agent_code;
                this.Record.hbl_agent_name = _Rec.hbl_agent_name;
                this.Record.hbl_agent_br_id = _Rec.hbl_agent_br_id;
                this.Record.hbl_agent_br_no = _Rec.hbl_agent_br_no;
                this.Record.hbl_agent_br_addr = _Rec.hbl_agent_br_addr;

                this.Record.hbl_exp_id = _Rec.hbl_exp_id;
                this.Record.hbl_exp_code = _Rec.hbl_exp_code;
                this.Record.hbl_exp_name = _Rec.hbl_exp_name;
                this.Record.hbl_exp_br_id = _Rec.hbl_exp_br_id;
                this.Record.hbl_exp_br_no = _Rec.hbl_exp_br_no;
                this.Record.hbl_exp_br_addr = _Rec.hbl_exp_br_addr;

                this.Record.hbl_imp_id = _Rec.hbl_imp_id;
                this.Record.hbl_imp_code = _Rec.hbl_imp_code;
                this.Record.hbl_imp_name = _Rec.hbl_imp_name;
                this.Record.hbl_imp_br_id = _Rec.hbl_imp_br_id;
                this.Record.hbl_imp_br_no = _Rec.hbl_imp_br_no;
                this.Record.hbl_imp_br_addr = _Rec.hbl_imp_br_addr;
                this.Record.hbl_consignee_is_foreigner = _Rec.hbl_consignee_is_foreigner;

                this.Record.hbl_terms = _Rec.hbl_terms;
                this.Record.hbl_location_id = _Rec.hbl_location_id;
                this.Record.hbl_location_code = _Rec.hbl_location_code;
                this.Record.hbl_location_name = _Rec.hbl_location_name;

                this.Record.hbl_mbl_no = _Rec.hbl_mbl_no;
                this.Record.hbl_mbl_bookslno = _Rec.hbl_mbl_bookslno
                this.Record.hbl_mbl_bookno = _Rec.hbl_mbl_bookno;
                this.Record.hbl_commodity = _Rec.hbl_commodity;
                this.Record.hbl_direct_bl = _Rec.hbl_direct_bl;

                this.Record.hbl_nature = _Rec.hbl_nature;
                this.Record.hbl_coloader_id = _Rec.hbl_coloader_id;
                this.Record.hbl_coloader_code = _Rec.hbl_coloader_code;
                this.Record.hbl_coloader_name = _Rec.hbl_coloader_name;


                this.AGENTRECORD = new SearchTable();
                this.AGENTRECORD.controlname = "AGENT";
                this.AGENTRECORD.displaycolumn = "CODE";
                this.AGENTRECORD.type = "CUSTOMER";
                this.AGENTRECORD.where = " CUST_IS_AGENT = 'Y' ";
                this.AGENTRECORD.id = this.Record.hbl_agent_id;
                this.AGENTRECORD.code = this.Record.hbl_agent_code;
                this.AGENTRECORD.name = this.Record.hbl_agent_name;

                this.AGENTADDRECORD = new SearchTable();
                this.AGENTADDRECORD.controlname = "AGENTADDRESS";
                this.AGENTADDRECORD.displaycolumn = "CODE";
                this.AGENTADDRECORD.type = "CUSTOMERADDRESS";
                this.AGENTADDRECORD.id = this.Record.hbl_agent_br_id;
                this.AGENTADDRECORD.code = this.Record.hbl_agent_br_no;
                this.AGENTADDRECORD.name = "";
                this.AGENTADDRECORD.parentid = this.Record.hbl_agent_id;

                this.SEACARRIERRECORD = new SearchTable();
                this.SEACARRIERRECORD.controlname = "SEACARRIER";
                this.SEACARRIERRECORD.displaycolumn = "NAME";
                this.SEACARRIERRECORD.type = this.carriertype;
                this.SEACARRIERRECORD.id = this.Record.hbl_carrier_id;
                this.SEACARRIERRECORD.code = this.Record.hbl_carrier_code;
                this.SEACARRIERRECORD.name = this.Record.hbl_carrier_name;

                this.EXPRECORD = new SearchTable();
                this.EXPRECORD.controlname = "SHIPPER";
                this.EXPRECORD.displaycolumn = "CODE";
                this.EXPRECORD.type = "CUSTOMER";
                this.EXPRECORD.where = " CUST_IS_SHIPPER = 'Y' ";
                this.EXPRECORD.id = this.Record.hbl_exp_id;
                this.EXPRECORD.code = this.Record.hbl_exp_code;
                this.EXPRECORD.name = this.Record.hbl_exp_name;

                this.EXPADDRECORD = new SearchTable();
                this.EXPADDRECORD.controlname = "SHIPPERADDRESS";
                this.EXPADDRECORD.displaycolumn = "CODE";
                this.EXPADDRECORD.type = "CUSTOMERADDRESS";
                this.EXPADDRECORD.id = this.Record.hbl_exp_br_id;
                this.EXPADDRECORD.code = this.Record.hbl_exp_br_no;
                this.EXPADDRECORD.name = "";
                this.EXPADDRECORD.parentid = this.Record.hbl_exp_id;


                this.IMPRECORD = new SearchTable();
                this.IMPRECORD.controlname = "CONSIGNEE";
                this.IMPRECORD.displaycolumn = "CODE";
                this.IMPRECORD.type = "CUSTOMER";
                this.IMPRECORD.where = " CUST_IS_CONSIGNEE = 'Y' ";
                this.IMPRECORD.id = this.Record.hbl_imp_id;
                this.IMPRECORD.code = this.Record.hbl_imp_code;
                this.IMPRECORD.name = this.Record.hbl_imp_name;
                this.IMPRECORD.parentid = "";

                this.IMPADDRECORD = new SearchTable();
                this.IMPADDRECORD.controlname = "CONSIGNEEADDRESS";
                this.IMPADDRECORD.displaycolumn = "CODE";
                this.IMPADDRECORD.type = "CUSTOMERADDRESS";
                this.IMPADDRECORD.id = this.Record.hbl_imp_br_id;
                this.IMPADDRECORD.code = this.Record.hbl_imp_br_no;
                this.IMPADDRECORD.name = "";
                this.IMPADDRECORD.parentid = this.Record.hbl_imp_id;

                this.LOCATIONRECORD = new SearchTable();
                this.LOCATIONRECORD.controlname = "LOCATION";
                this.LOCATIONRECORD.displaycolumn = "NAME";
                this.LOCATIONRECORD.type = "CITY";
                this.LOCATIONRECORD.id = this.Record.hbl_location_id;
                this.LOCATIONRECORD.code = this.Record.hbl_location_code;
                this.LOCATIONRECORD.name = this.Record.hbl_location_name;

                this.COLOADERRECORD = new SearchTable();
                this.COLOADERRECORD.controlname = "COLOADER";
                this.COLOADERRECORD.displaycolumn = "CODE";
                this.COLOADERRECORD.type = "CUSTOMER";
                this.COLOADERRECORD.id = this.Record.hbl_coloader_id;
                this.COLOADERRECORD.code = this.Record.hbl_coloader_code;
                this.COLOADERRECORD.name = this.Record.hbl_coloader_name;

            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }

    // Load a single Record for VIEW/EDIT
    GetRecord(Id: string) {
        this.loading = true;

        let SearchData = {
            pkid: Id,
        };

        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.mainService.GetRecord(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.SblList = response.sbllist;
                this.LoadData(response.record);
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }

    LoadData(_Record: Hblm) {

        this.Record = _Record;
        this.Record.rec_mode = this.mode;
        this.Record.JobList = _Record.JobList;
        this.sExp_ID = _Record.hbl_exp_id;
        this.sImp_ID = _Record.hbl_imp_id;
        if (this.type.toString() == "SEA EXPORT") {
            if (this.Record.hbl_bl_type == "OLD")
                this.btnbltiltle = "House BL/FCR";
            else
                this.btnbltiltle = "House BL";
        }
        this.InitLov();

        this.BILLTORECORD.id = this.Record.hbl_billto_id;
        this.BILLTORECORD.code = this.Record.hbl_billto_code;
        this.BILLTORECORD.name = this.Record.hbl_billto_name;


        this.EXPRECORD.id = this.Record.hbl_exp_id;
        this.EXPRECORD.code = this.Record.hbl_exp_code;
        this.EXPRECORD.name = this.Record.hbl_exp_name;
        this.EXPADDRECORD.id = this.Record.hbl_exp_br_id;
        this.EXPADDRECORD.code = this.Record.hbl_exp_br_no;
        this.EXPADDRECORD.parentid = this.Record.hbl_exp_id;

        this.AGENTRECORD.id = this.Record.hbl_agent_id;
        this.AGENTRECORD.code = this.Record.hbl_agent_code;
        this.AGENTRECORD.name = this.Record.hbl_agent_name;
        this.AGENTADDRECORD.id = this.Record.hbl_agent_br_id;
        this.AGENTADDRECORD.code = this.Record.hbl_agent_br_no;
        this.AGENTADDRECORD.parentid = this.Record.hbl_agent_id;

        this.SEACARRIERRECORD.id = this.Record.hbl_carrier_id;
        this.SEACARRIERRECORD.code = this.Record.hbl_carrier_code;
        this.SEACARRIERRECORD.name = this.Record.hbl_carrier_name;

        this.IMPRECORD.id = this.Record.hbl_imp_id;
        this.IMPRECORD.code = this.Record.hbl_imp_code;
        this.IMPRECORD.name = this.Record.hbl_imp_name;
        this.IMPADDRECORD.id = this.Record.hbl_imp_br_id;
        this.IMPADDRECORD.code = this.Record.hbl_imp_br_no;
        this.IMPADDRECORD.parentid = this.Record.hbl_imp_id;

        this.LOCATIONRECORD.id = this.Record.hbl_location_id;
        this.LOCATIONRECORD.code = this.Record.hbl_location_code;
        this.LOCATIONRECORD.name = this.Record.hbl_location_name;

        this.COLOADERRECORD.id = this.Record.hbl_coloader_id;
        this.COLOADERRECORD.code = this.Record.hbl_coloader_code;
        this.COLOADERRECORD.name = this.Record.hbl_coloader_name;

        if (this.mode == "EDIT") {
            this.SALESMANRECORD.id = this.Record.hbl_salesman_id;
            this.SALESMANRECORD.code = this.Record.hbl_salesman_code;
            this.SALESMANRECORD.name = this.Record.hbl_salesman_name;
        }

        this.old_shipper_id = this.Record.hbl_exp_id;
        this.old_billto_id = this.Record.hbl_billto_id;
        this.old_consignee_id = this.Record.hbl_imp_id;

        this.Record.hbl_old_exp_id = this.Record.hbl_exp_id;
        this.Record.hbl_old_imp_id = this.Record.hbl_imp_id;

        //Fill Duplicate Job
        if (this.mode == "ADD") {
            this.btnbltiltle = "House BL";
            this.old_shipper_id = '';
            this.old_billto_id = '';
            this.old_consignee_id = '';

            this.Record.hbl_old_exp_id = '';
            this.Record.hbl_old_imp_id = '';
            this.Record.hbl_pkid = this.pkid;
            this.Record.hbl_no = null;
            this.Record.hbl_cf_date = this.gs.defaultValues.today;
            this.Record.hbl_mbl_id = this.master_id;
            this.Record.hbl_mbl_no = this.master_no;
            this.Record.hbl_mbl_bookslno = this.master_bkslno;
            this.Record.hbl_mbl_bookno = this.master_bkno;
            this.Record.hbl_bl_no = '';
            this.Record.hbl_date = '';
            this.Record.hbl_salesman_id = '';
            this.Record.hbl_salesman_code = '';
            this.Record.hbl_salesman_name = '';
            this.Record.hbl_bl_type = '';
            this.Record.hbl_blno_generated = 'N';
            this.Record.hbl_fcr_no = '';

            this.SALESMANRECORD.id = this.Record.hbl_salesman_id;
            this.SALESMANRECORD.code = this.Record.hbl_salesman_code;
            this.SALESMANRECORD.name = this.Record.hbl_salesman_name;
            this.Record.lock_record = false;
            this.Record.JobList = new Array<any>();
            this.JobList(this.Record);
        }

        this.masterexist = this.IsMasterExist();
        this.jobexist = this.IsJobExist();

    }

    // Save Data

    Save() {
        let bConsigneeChanged: boolean = false;
        try {
            // consignee is a foreign shipper
            if (this.Record.hbl_consignee_is_foreigner) {
                if (this.old_consignee_id != this.Record.hbl_imp_id)
                    bConsigneeChanged = true;
            }

            if (this.old_shipper_id != this.Record.hbl_exp_id || this.old_billto_id != this.Record.hbl_billto_id || bConsigneeChanged)
                this.CheckCrLimit(true);
            else
                this.SaveFinal();
        }
        catch (error) {
            alert(error.message);
        }
    }


    SaveFinal() {
        if (!this.allvalid())
            return;
        this.loading = true;
        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.Record.rec_category = this.type;
        this.Record._globalvariables = this.gs.globalVariables;
        this.mainService.Save(this.Record)
            .subscribe(response => {
                this.loading = false;
                if (this.mode == 'ADD') {
                    this.Record.hbl_no = response.docno;
                    this.InfoMessage = "New Record " + this.Record.hbl_no + " Generated Successfully";
                } else
                    this.InfoMessage = "Save Complete";

                this.mode = 'EDIT';
                this.Record.rec_mode = this.mode;
                this.Record.hbl_unlockid = '';
                this.old_shipper_id = this.Record.hbl_exp_id;
                this.old_billto_id = this.Record.hbl_billto_id;
                this.old_consignee_id = this.Record.hbl_imp_id;
                this.Record.hbl_old_exp_id = this.Record.hbl_exp_id;
                this.Record.hbl_old_imp_id = this.Record.hbl_imp_id;
                //if (this.Record.hbl_mbl_bookslno != null)
                //  if (this.Record.hbl_mbl_bookslno.length > 0)
                //    this.disableBookslno = true;

                this.masterexist = this.IsMasterExist();
                this.jobexist = this.IsJobExist();
                if (this.isModalWindow == 'Y') {
                    if (this.callbackevent != null)
                        this.callbackevent.emit({ saction: 'SAVE', mblid: this.Record.hbl_mbl_id });
                } else {
                    this.RefreshList();
                }
                alert(this.InfoMessage);
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }

    allvalid() {
        let sError: string = "";
        let bret: boolean = true;
        this.ErrorMessage = '';
        this.InfoMessage = '';
        if (this.isModalWindow == "Y" && this.gs.isBlank(this.master_id)) {
            bret = false;
            sError += "\n\r | Invalid Master ID";
        }
        // if (this.gs.isBlank(this.Record.hbl_cf_date)) {
        //     bret = false;
        //     sError += "\n\r | Date Cannot Be Blank";
        // }
        // if (this.gs.isBlank(this.Record.hbl_exp_id)) {
        //     bret = false;
        //     sError += "\n\r | Exporter Cannot Be Blank";
        // }
        // if (this.gs.isBlank(this.Record.hbl_imp_id)) {
        //     bret = false;
        //     sError += "\n\r | Importer Cannot Be Blank";
        // }
        // if (this.gs.isBlank(this.Record.hbl_agent_id)) {
        //     bret = false;
        //     sError += "\n\r | Agent Cannot Be Blank";
        // }
        // if (this.gs.isBlank(this.Record.hbl_carrier_id)) {
        //     bret = false;
        //     sError += "\n\r | Carrier Cannot Be Blank";
        // }

        if (this.Record.hbl_exp_id.trim() != this.sExp_ID && this.Record.JobList.length > 0) {
            bret = false;
            sError += "\n\r | Job List not proper, please Click the find button";
        }
        if (this.Record.hbl_imp_id.trim() != this.sImp_ID && this.Record.JobList.length > 0) {
            bret = false;
            sError += "\n\r | Job List not proper, please Click the find button";
        }

        if (bret === false) {
            this.ErrorMessage = sError;
            alert(this.ErrorMessage);
        }
        return bret;
    }

    CheckCrLimit(bCallSave: boolean = false) {

        if (this.Record.hbl_exp_id == "") {
            alert('Shipper cannot be blank');
            return;
        }

        this.loading = true;
        let SearchData = {
            type: 'SI ' + this.type,
            searchfrom: 'SI',
            comp_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            customerid: this.Record.hbl_exp_id,
            billtoid: this.Record.hbl_billto_id,
            consigneeid: this.Record.hbl_imp_id
        };

        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.mainService.GetCreditLimit(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.bCreditLimit = response.retvalue;
                this.CrList = response.list;
                this.unlockparentid = response.unlockparentid;
                this.unlockcustomername = response.unlockcustomername;

                if (!this.bCreditLimit) {
                    this.ErrorMessage = response.message;
                    this.showalert = true;
                }
                if (this.bCreditLimit && bCallSave) {
                    if (response.unlockid != '') {
                        this.Record.hbl_unlockid = response.unlockid;
                    }
                    this.SaveFinal();
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }




    RefreshList() {
        if (this.RecordList == null)
            return;
        var REC = this.RecordList.find(rec => rec.hbl_pkid == this.Record.hbl_pkid);
        if (REC == null) {
            this.RecordList.push(this.Record);
        }
        else {
            REC.hbl_no = this.Record.hbl_no;
            REC.hbl_date = this.Record.hbl_date;
            REC.hbl_exp_name = this.Record.hbl_exp_name;
            REC.hbl_imp_name = this.Record.hbl_imp_name;
            //REC.job_pol_name = this.Record.job_pol_name;
            //REC.job_pod_name = this.Record.job_pod_name;
            REC.hbl_agent_name = this.Record.hbl_agent_name;
            //REC.job_commodity_name = this.Record.job_commodity_name;
            //REC.job_type = this.Record.job_type;
            //REC.job_nomination = this.Record.job_nomination;
            //REC.job_terms = this.Record.job_terms;
            //REC.job_status = this.Record.job_status;
            REC.hbl_cf_date = this.Record.hbl_cf_date;
            REC.hbl_sidate = this.gs.ConvertDate2DisplayFormat(this.Record.hbl_cf_date);
        }
    }


    OnBlur(field: string) {
        switch (field) {
            case 'hbl_remarks':
                {
                    this.Record.hbl_remarks = this.Record.hbl_remarks.toUpperCase();
                    break;
                }
            case 'hbl_profit':
                {
                    this.Record.hbl_profit = this.gs.roundNumber(this.Record.hbl_profit, 2);
                    break;
                }
            case 'hbl_commodity':
                {
                    this.Record.hbl_commodity = this.Record.hbl_commodity.toUpperCase();
                    break;
                }
            case 'searchstring':
                {
                    this.searchstring = this.searchstring.toUpperCase().trim();
                    break;
                }
            case 'hbl_mbl_bookslno':
                {
                    this.SearchRecord('hbl_mbl_bookslno');
                    break;
                }

        }
    }
    SearchRecord(controlname: string) {
        this.ErrorMessage = '';

        if (controlname == "hbl_mbl_bookslno") {
            this.Record.hbl_mbl_id = this.master_id;
            this.Record.hbl_mbl_no = this.master_no;
            this.Record.hbl_mbl_bookno = this.master_bkno;
            if (this.Record.hbl_mbl_bookslno.trim().length <= 0)
                return;
        } else if (controlname == 'hbl_no') {
            if (this.hbl_no.trim().length <= 0) {
                this.ErrorMessage = 'Please Enter a  SI Number and Continue......';
                alert(this.ErrorMessage);
                return;
            }
        }

        this.loading = true;
        let SearchData = {
            rowtype: this.type,
            table: 'linerbkm',
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            year_code: this.gs.globalVariables.year_code,
            book_slno: '',
            hbl_no: ''
        };

        if (controlname == 'hbl_mbl_bookslno') {
            SearchData.rowtype = this.type;
            SearchData.table = 'linerbkm';
            SearchData.company_code = this.gs.globalVariables.comp_code;
            SearchData.branch_code = this.gs.globalVariables.branch_code;
            SearchData.year_code = this.gs.globalVariables.year_code;
            SearchData.book_slno = this.Record.hbl_mbl_bookslno;
        } else if (controlname == 'hbl_no') {
            SearchData.table = 'hblm';
            SearchData.company_code = this.gs.globalVariables.comp_code;
            SearchData.branch_code = this.gs.globalVariables.branch_code;
            SearchData.year_code = this.gs.globalVariables.year_code;
            SearchData.hbl_no = this.hbl_no;
            if (this.type == "AIR EXPORT")
                SearchData.rowtype = "HBL-AE";
            else if (this.type == "SEA EXPORT")
                SearchData.rowtype = "HBL-SE";
            else
                SearchData.rowtype = "";
        }

        this.gs.SearchRecord(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.ErrorMessage = '';
                if (controlname == 'hbl_mbl_bookslno') {
                    this.Record.hbl_mbl_id = this.master_id;
                    if (response.linerbkm.length > 0) {
                        this.Record.hbl_mbl_id = response.linerbkm[0].book_pkid;
                        this.Record.hbl_mbl_bookno = response.linerbkm[0].book_no;
                        this.Record.hbl_mbl_no = response.linerbkm[0].book_mblno;
                    }
                    else {
                        this.ErrorMessage = 'Invalid Booking';
                        alert(this.ErrorMessage);
                    }
                } else if (controlname == 'hbl_no') {
                    if (response.hblm.length > 0) {
                        this.GetRecord(response.hblm[0].hbl_pkid);
                    }
                    else {
                        this.ErrorMessage = 'Invalid SI#';
                        alert(this.ErrorMessage);
                    }
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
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


    JobList(_Record: Hblm) {

        this.ErrorMessage = '';
        this.InfoMessage = '';
        if (this.Record.hbl_exp_id.trim().length <= 0) {

            this.ErrorMessage += " | Exporter Cannot Be Blank";
        }
        if (this.Record.hbl_imp_id.trim().length <= 0) {

            this.ErrorMessage += "\n\r | Importer Cannot Be Blank";
        }

        if (this.ErrorMessage) {
            alert(this.ErrorMessage);
            return;
        }

        this.sExp_ID = _Record.hbl_exp_id;
        this.sImp_ID = _Record.hbl_imp_id;

        this.loading = true;
        let SearchData = {
            rowtype: this.type,
            exporterid: this.sExp_ID,
            importerid: this.sImp_ID,
            hblid: _Record.hbl_pkid,
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            year_code: this.gs.globalVariables.year_code
        };

        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.mainService.JobList(SearchData)
            .subscribe(response => {
                this.loading = false;
                _Record.JobList = response.list;

            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }

    IsMasterExist() {
        let bret: boolean = false;
        if (this.Record.hbl_mbl_id != null)
            if (this.Record.hbl_mbl_id.length > 0)
                bret = true;
        return bret;
    }
    IsJobExist() {
        let bret: boolean = false;
        var REC = this.Record.JobList.find(rec => rec.job_selected == true);
        if (REC != null)
            bret = true;
        return bret;
    }
    ShowBL(_type: string = "HBL") {
        this.invoke_se_type = _type;
        this.currentPage = 'BLPAGE';
    }

    pageChanged(params: any) {
        this.Record.hbl_bl_no = params.hblno;
        this.Record.hbl_fcr_no = params.fcrno;
        this.Record.hbl_blno_generated = params.blnogenerated;
        if (params.invokefrom == "SBL") {
            if (params.sblist.length > 1) {
                this.SblList = params.sblist;
                if (params.sblmode == "NEW")
                    this.Record.hbl_sbl_desc = 'SBL-' + params.sblslno;
                else
                    this.Record.hbl_sbl_desc = params.sblmode;
            }
        }
        this.currentPage = 'ROOTPAGE';
    }
    open(content: any) {
        this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
    }
    ShowRate(buysellrate: any) {
        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.open(buysellrate);
    }
    ShowHistory(history: any) {
        this.ErrorMessage = '';
        this.open(history);
    }

    AmsFiling(amsedi: any) {
        this.ErrorMessage = '';
        this.open(amsedi);
    }

    ModifiedRecords(params: any) {
        //shiptracking call back
    }


    ISFReport(mailsent: any) {

        this.loading = true;
        let SearchData = {
            type: '',
            pkid: '',
            report_folder: '',
            comp_code: '',
            branch_code: ''
        };

        SearchData.type = this.type;
        SearchData.pkid = this.pkid;
        SearchData.report_folder = this.gs.globalVariables.report_folder;
        SearchData.comp_code = this.gs.globalVariables.comp_code;
        SearchData.branch_code = this.gs.globalVariables.branch_code;

        this.ErrorMessage = '';
        this.InfoMessage = '';
        this.mainService.ISFReport(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.To_ids = response.mailto_ids;
                this.mSubject = response.subject;
                this.mMsg = response.message;
                this.AttachList = new Array<any>();
                this.AttachList.push({ filename: response.filename, filetype: response.filetype, filedisplayname: response.filedisplayname, filesize: response.filesize });
                this.open(mailsent);

                // this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }
    Downloadfile(filename: string, filetype: string, filedisplayname: string) {
        this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
    }

    Return() {
        this.gs.ClosePage('', false);
    }

    callbackeventremarks(params: any) {

        if (params.action == "SAVE") {
            if (this.RecordList != null) {
                var REC = this.RecordList.find(rec => rec.hbl_pkid == params.id);
                if (REC != null) {
                    REC.hbl_bill_status = params.bill_status;
                }
            }
        }
    }
    showBillRemarks(_spkid: string, _srefno: string, _sbillstatus: string) {
    this._billremarks.show(_spkid, this.type, _srefno, _sbillstatus);
  }
}
