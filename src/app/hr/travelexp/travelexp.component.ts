import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { TravelExpense, TravelRules } from '../models/travelexpense';
import { TravelExpenseService } from '../services/travelexpense.service';
import { SearchTable } from '../../shared/models/searchtable';

@Component({
    selector: 'app-travelexp',
    templateUrl: './travelexp.component.html',
    providers: [TravelExpenseService]
})

export class TravelExpenseComponent {
    // Local Variables 
    title = 'Travel Expense';

    @Input() menuid: string = '';
    @Input() type: string = '';
    InitCompleted: boolean = false;
    menu_record: any;
    disableSave = true;
    loading = false;
    bAdmin: boolean = false;
    bDocs: boolean = false;
    bExcel: boolean = false;
    bCompany: boolean = false;
    bApproved: boolean = false;
    bEmail: boolean = false;
    bAdd: boolean = false;
    sub: any;
    urlid: string;
    modal: any;
    bValueChanged: boolean = false;
    bLocked: boolean = false;
    approvalstatus: string = '';

    // Single Record for add/edit/view details
    Record: TravelExpense = new TravelExpense;
    TrRecord: TravelRules = new TravelRules;

    constructor(
        private modalService: NgbModal,
        public ms: TravelExpenseService,
        private route: ActivatedRoute,
        public gs: GlobalService
    ) {
        // URL Query Parameter 
        this.sub = this.route.queryParams.subscribe(params => {
            if (params["parameter"] != "") {
                var options = JSON.parse(params["parameter"]);
                this.menuid = options.menuid;
                this.type = options.type;
            }
        });
    }

    // Init Will be called After executing Constructor
    ngOnInit() {
        if (!this.InitCompleted) {
            this.InitCompleted = true;
            this.InitComponent();
        }

        this.ms.init(this.menuid);
        if (this.ms.state.mode == "ADD")
            this.ActionHandler('LIST', '');
            ///this.ActionHandler('ADD', '');
        else if (this.ms.state.mode == "EDIT")
            this.ActionHandler('EDIT', this.ms.state.pkid)
    }

    InitComponent() {
        this.bAdmin = false;
        this.bDocs = false;
        this.bExcel = false;
        this.bCompany = false;
        this.bApproved = false;
        this.bEmail = false;
        this.bAdd = false;
        this.approvalstatus = '';
        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record) {
            this.title = this.menu_record.menu_name;
            if (this.menu_record.rights_admin)
                this.bAdmin = true;
            if (this.menu_record.rights_docs)
                this.bDocs = true;
            if (this.menu_record.rights_print)
                this.bExcel = true;
            if (this.menu_record.rights_company)
                this.bCompany = true;
            if (this.menu_record.rights_email)
                this.bEmail = true;
            if (this.menu_record.rights_add)
                this.bAdd = true;
            if (this.menu_record.rights_approval.length > 0) {

                if (this.menu_record.rights_approval.indexOf('{APRVD}') >= 0)
                    this.bApproved = true;
                if (this.menu_record.rights_approval.indexOf('APPROVED') >= 0) {
                    this.approvalstatus += 'APPROVED';
                }
                if (this.menu_record.rights_approval.indexOf('SANCTIONED') >= 0) {
                    if (this.approvalstatus != '')
                        this.approvalstatus += ',';
                    this.approvalstatus += 'SANCTIONED';
                }
                if (this.menu_record.rights_approval.indexOf('REJECTED') >= 0) {
                    if (this.approvalstatus != '')
                        this.approvalstatus += ',';
                    this.approvalstatus += 'REJECTED';
                }
            }
        }

        if (this.gs.globalVariables.user_code == "ADMIN") {
            this.bApproved = true;
            this.approvalstatus = 'APPROVED,SANCTIONED,REJECTED'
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
        this.ms.LoadDefault(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.ms.state.NoteList = response.list;
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }

    LovSelected(_Record: SearchTable) {
        if (_Record.controlname == "EMPLOYEE") {
            this.Record.te_emp_id = _Record.id;
            this.Record.te_emp_code = _Record.code;
            this.Record.te_emp_name = _Record.name;
            this.Record.rec_branch_code = _Record.col2;
            this.Record.te_grade_id = _Record.col3;
            this.Record.te_grade_name = _Record.col4;
            this.SearchRecord('travelrules');
        }
    }


    //function for handling LIST/NEW/EDIT Buttons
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
            report_folder: this.gs.globalVariables.report_folder,
            user_code: this.gs.globalVariables.user_code,
            from_date: this.ms.state.from_date,
            to_date: this.ms.state.to_date,
            badmin: this.bAdmin,
            bcompany: this.bCompany
        };
        this.ms.state.selectedRowIndex = 0;
        this.restoreRowPosition();
        this.ms.state.ErrorMessage = '';
        this.ms.List(SearchData)
            .subscribe(response => {
                this.loading = false;
                if (_type == 'EXCEL')
                    this.Downloadfile(response.reportfile, _type, response.filedisplayname);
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

    NewRecord() {
        this.bLocked = false;
        this.ms.state.pkid = this.gs.getGuid();
        this.Record = new TravelExpense();
        this.Record.te_pkid = this.ms.state.pkid;
        this.Record.te_slno = null;
        this.Record.te_date = this.gs.defaultValues.today;
        this.Record.te_emp_id = this.gs.globalVariables.emp_id;
        this.Record.te_emp_code = this.gs.globalVariables.emp_code;
        this.Record.te_emp_name = this.gs.globalVariables.emp_name;
        this.Record.te_grade_id = '';
        this.Record.te_grade_code = '';
        this.Record.te_grade_name = '';
        this.Record.te_travel_from = '';
        this.Record.te_travel_to = '';
        this.Record.te_purpose = '';
        this.Record.te_travel_mode = 'TRAIN';
        this.Record.te_city_type = 'METRO';
        this.Record.te_own_arrangement = false;
        this.Record.te_lodging_days = 0;
        this.Record.te_lodging_amt = 0;
        this.Record.te_boarding_days = 0;
        this.Record.te_boarding_amt = 0;
        this.Record.te_conv_comp_car_amt = 0;
        this.Record.te_conv_taxi_amt = 0;
        this.Record.te_conv_auto_amt = 0;
        this.Record.te_conv_others_amt = 0;
        this.Record.te_conv_total = 0;
        this.Record.te_misc_amt = 0;
        this.Record.te_total = 0;
        this.Record.te_remarks = '';
        this.Record.te_travel_rules = '';
        this.Record.rec_branch_code = '';
        this.Record.te_date_from = '';
        this.Record.te_date_to = '';
        this.Record.te_travel_with = '';

        this.Record.te_lodging_amt_aprvd = 0;
        this.Record.te_boarding_amt_aprvd = 0;
        this.Record.te_misc_amt_aprvd = 0;
        this.Record.te_conv_comp_car_amt_aprvd = 0;
        this.Record.te_conv_taxi_amt_aprvd = 0;
        this.Record.te_conv_auto_amt_aprvd = 0;
        this.Record.te_conv_others_amt_aprvd = 0;
        this.Record.te_total_aprvd = 0;
        this.Record.te_travel_fare_amt = 0;
        this.Record.te_travel_fare_by = 'NA';
        this.Record.te_travel_fare_amt_aprvd = 0;

        this.Record.te_adv_amt = 0;
        this.Record.te_cr_card_amt = 0;

        this.Record.rec_locked = false;
        this.Record.lock_record = false;
        this.Record.rec_mode = this.ms.state.mode;


        this.TrRecord = new TravelRules();
        if (!this.gs.isBlank(this.Record.te_emp_id))
            this.SearchRecord('travelrules');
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
                this.LoadData(response.record);
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }

    LoadData(_Record: TravelExpense) {
        this.Record = _Record;
        this.Record.rec_mode = this.ms.state.mode;
        this.bLocked = this.Record.rec_locked;

        this.TrRecord = new TravelRules();
        if (this.Record.te_travel_rules.length > 0) {
            this.TrRecord = JSON.parse(this.Record.te_travel_rules);
        }
    }


    // Save Data
    Save(_type: string) {
        if (_type == "SAVE") {
            if (!this.allvalid())
                return;
        }
        if (_type == "SUBMIT") {
            if (this.Record.rec_locked) {
                alert('Already Submitted.')
                return;
            }
            if (!confirm("Do you want to Submit")) {
                return;
            }
        }
        this.loading = true;
        this.ms.state.ErrorMessage = '';
        this.Record.row_type = _type;
        this.Record._globalvariables = this.gs.globalVariables;
        this.ms.Save(this.Record)
            .subscribe(response => {
                this.loading = false;
                if (this.ms.state.mode == 'ADD') {
                    this.Record.te_slno = response.slno;
                }
                if (_type == "SAVE" || _type == "APRVD-SAVE")
                    this.ms.state.ErrorMessage = "Save Complete";

                if (_type == "UNLOCK") {
                    this.Record.rec_locked = false;
                    this.ms.state.ErrorMessage = "Successfully Unlocked";
                    alert(this.ms.state.ErrorMessage);
                }

                this.ms.state.mode = 'EDIT';
                this.Record.rec_mode = this.ms.state.mode;
                this.bLocked = this.Record.rec_locked;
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
        if (this.Record.te_emp_id.trim().length <= 0) {
            bret = false;
            sError = "Employee cannot be blank";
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
        var REC = this.ms.state.RecordList.find(rec => rec.te_pkid == this.Record.te_pkid);
        if (REC == null) {
            this.ms.state.RecordList.push(this.Record);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.te_date = this.gs.ConvertDate2DisplayFormat(this.Record.te_date);
            REC.te_emp_name = this.Record.te_emp_name;
            REC.rec_branch_code = this.Record.rec_branch_code;
            REC.te_grade_name = this.Record.te_grade_name;
            REC.te_travel_mode = this.Record.te_travel_mode;
            REC.te_travel_from = this.Record.te_travel_from;
            REC.te_travel_to = this.Record.te_travel_to;
            REC.te_city_type = this.Record.te_city_type;
            REC.te_purpose = this.Record.te_purpose;
            REC.te_own_arrangement = this.Record.te_own_arrangement;
            REC.te_lodging_days = this.Record.te_lodging_days;
            REC.te_lodging_amt = this.Record.te_lodging_amt;
            REC.te_boarding_days = this.Record.te_boarding_days;
            REC.te_boarding_amt = this.Record.te_boarding_amt;
            REC.te_conv_total = this.Record.te_conv_total;
            REC.te_misc_amt = this.Record.te_misc_amt;
            REC.te_total = this.Record.te_total;
            REC.te_remarks = this.Record.te_remarks;
            REC.te_travel_with = this.Record.te_travel_with;
            REC.te_travel_fare_amt = this.Record.te_travel_fare_amt;
            REC.te_travel_fare_by = this.Record.te_travel_fare_by;
            REC.te_date_from = this.gs.ConvertDate2DisplayFormat(this.Record.te_date_from);
            REC.te_date_to = this.gs.ConvertDate2DisplayFormat(this.Record.te_date_to);
        }
    }


    Close() {
        this.ActionHandler('LIST', '');
        this.gs.ClosePage('home');
    }

    // ShowDocuments(doc: any) {
    //     this.ms.state.ErrorMessage = '';
    //     this.open(doc);
    // }

    open(content: any) {
        this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
    }

    OnBlur(controlname: string) {

        if (controlname == 'searchstring') {
            this.ms.state.searchstring = this.ms.state.searchstring.toUpperCase();
        }
        if (controlname == 'te_travel_from') {
            this.Record.te_travel_from = this.Record.te_travel_from.toUpperCase();
        }
        if (controlname == 'te_travel_to') {
            this.Record.te_travel_to = this.Record.te_travel_to.toUpperCase();
        }
        if (controlname == 'te_purpose') {
            this.Record.te_purpose = this.Record.te_purpose.toUpperCase();
        }
        if (controlname == 'te_remarks') {
            this.Record.te_remarks = this.Record.te_remarks.toUpperCase();
        }
        if (controlname == 'te_travel_with') {
            this.Record.te_travel_with = this.Record.te_travel_with.toUpperCase();
        }
        if (controlname == 'te_travel_fare_amt') {
            this.Record.te_travel_fare_amt = this.gs.roundNumber(this.Record.te_travel_fare_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }
        if (controlname == 'te_lodging_days') {
            this.Record.te_lodging_days = this.gs.roundNumber(this.Record.te_lodging_days, 0);
        }
        if (controlname == 'te_lodging_amt') {
            this.Record.te_lodging_amt = this.gs.roundNumber(this.Record.te_lodging_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }
        if (controlname == 'te_boarding_days') {
            this.Record.te_boarding_days = this.gs.roundNumber(this.Record.te_boarding_days, 0);
        }
        if (controlname == 'te_boarding_amt') {
            this.Record.te_boarding_amt = this.gs.roundNumber(this.Record.te_boarding_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }
        if (controlname == 'te_conv_comp_car_amt') {
            this.Record.te_conv_comp_car_amt = this.gs.roundNumber(this.Record.te_conv_comp_car_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }
        if (controlname == 'te_conv_taxi_amt') {
            this.Record.te_conv_taxi_amt = this.gs.roundNumber(this.Record.te_conv_taxi_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }
        if (controlname == 'te_conv_auto_amt') {
            this.Record.te_conv_auto_amt = this.gs.roundNumber(this.Record.te_conv_auto_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }
        if (controlname == 'te_conv_others_amt') {
            this.Record.te_conv_others_amt = this.gs.roundNumber(this.Record.te_conv_others_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }
        if (controlname == 'te_misc_amt') {
            this.Record.te_misc_amt = this.gs.roundNumber(this.Record.te_misc_amt, 0);
            if (this.bValueChanged)
                this.FindTotal();
        }

        if (controlname == 'te_travel_fare_amt_aprvd') {
            this.Record.te_travel_fare_amt_aprvd = this.gs.roundNumber(this.Record.te_travel_fare_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }

        if (controlname == 'te_lodging_amt_aprvd') {
            this.Record.te_lodging_amt_aprvd = this.gs.roundNumber(this.Record.te_lodging_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_boarding_amt_aprvd') {
            this.Record.te_boarding_amt_aprvd = this.gs.roundNumber(this.Record.te_boarding_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_misc_amt_aprvd') {
            this.Record.te_misc_amt_aprvd = this.gs.roundNumber(this.Record.te_misc_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_conv_comp_car_amt_aprvd') {
            this.Record.te_conv_comp_car_amt_aprvd = this.gs.roundNumber(this.Record.te_conv_comp_car_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_conv_taxi_amt_aprvd') {
            this.Record.te_conv_taxi_amt_aprvd = this.gs.roundNumber(this.Record.te_conv_taxi_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_conv_auto_amt_aprvd') {
            this.Record.te_conv_auto_amt_aprvd = this.gs.roundNumber(this.Record.te_conv_auto_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_conv_others_amt_aprvd') {
            this.Record.te_conv_others_amt_aprvd = this.gs.roundNumber(this.Record.te_conv_others_amt_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_total_aprvd') {
            this.Record.te_total_aprvd = this.gs.roundNumber(this.Record.te_total_aprvd, 0);
            if (this.bValueChanged)
                this.FindTotalAprvd();
        }
        if (controlname == 'te_adv_amt') {
            this.Record.te_adv_amt = this.gs.roundNumber(this.Record.te_adv_amt, 0);
        }
        if (controlname == 'te_cr_card_amt') {
            this.Record.te_cr_card_amt = this.gs.roundNumber(this.Record.te_cr_card_amt, 0);
        }
    }

    OnChange(field: string) {

        if (field == 'te_conv_comp_car_amt')
            this.bValueChanged = true;
        if (field == 'te_conv_taxi_amt')
            this.bValueChanged = true;
        if (field == 'te_conv_auto_amt')
            this.bValueChanged = true;
        if (field == 'te_conv_others_amt')
            this.bValueChanged = true;

        if (field == 'te_travel_fare_amt')
            this.bValueChanged = true;
        if (field == 'te_lodging_amt')
            this.bValueChanged = true;
        if (field == 'te_boarding_amt')
            this.bValueChanged = true;
        if (field == 'te_misc_amt')
            this.bValueChanged = true;

        if (field == 'te_travel_fare_amt_aprvd')
            this.bValueChanged = true;
        if (field == 'te_lodging_amt_aprvd')
            this.bValueChanged = true;
        if (field == 'te_boarding_amt_aprvd')
            this.bValueChanged = true;
        if (field == 'te_misc_amt_aprvd')
            this.bValueChanged = true;
        if (field == 'te_conv_comp_car_amt_aprvd')
            this.bValueChanged = true;
        if (field == 'te_conv_taxi_amt_aprvd')
            this.bValueChanged = true;
        if (field == 'te_conv_auto_amt_aprvd')
            this.bValueChanged = true;
        if (field == 'te_conv_others_amt_aprvd')
            this.bValueChanged = true;
    }

    OnFocus(field: string) {

        if (field == 'te_conv_comp_car_amt')
            this.bValueChanged = false;
        if (field == 'te_conv_taxi_amt')
            this.bValueChanged = false;
        if (field == 'te_conv_auto_amt')
            this.bValueChanged = false;
        if (field == 'te_conv_others_amt')
            this.bValueChanged = false;

        if (field == 'te_travel_fare_amt')
            this.bValueChanged = false;
        if (field == 'te_lodging_amt')
            this.bValueChanged = false;
        if (field == 'te_boarding_amt')
            this.bValueChanged = false;
        if (field == 'te_misc_amt')
            this.bValueChanged = false;

        if (field == 'te_travel_fare_amt_aprvd')
            this.bValueChanged = false;
        if (field == 'te_lodging_amt_aprvd')
            this.bValueChanged = false;
        if (field == 'te_boarding_amt_aprvd')
            this.bValueChanged = false;
        if (field == 'te_misc_amt_aprvd')
            this.bValueChanged = false;
        if (field == 'te_conv_comp_car_amt_aprvd')
            this.bValueChanged = false;
        if (field == 'te_conv_taxi_amt_aprvd')
            this.bValueChanged = false;
        if (field == 'te_conv_auto_amt_aprvd')
            this.bValueChanged = false;
        if (field == 'te_conv_others_amt_aprvd')
            this.bValueChanged = false;

    }

    Downloadfile(filename: string, filetype: string, filedisplayname: string) {
        this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
    }

    FindTotal() {
        if (this.bValueChanged == false)
            return;

        let tot: number = 0;
        tot = this.Record.te_conv_comp_car_amt;
        tot += this.Record.te_conv_taxi_amt;
        tot += this.Record.te_conv_auto_amt;
        tot += this.Record.te_conv_others_amt;

        tot = this.gs.roundNumber(tot, 0);
        this.Record.te_conv_total = tot;

        let grand_tot: number = 0;
        grand_tot = this.Record.te_lodging_amt;
        grand_tot += this.Record.te_boarding_amt;
        grand_tot += this.Record.te_conv_total;
        grand_tot += this.Record.te_misc_amt;
        grand_tot += this.Record.te_travel_fare_amt;

        grand_tot = this.gs.roundNumber(grand_tot, 0);
        this.Record.te_total = grand_tot;

    }

    FindTotalAprvd() {
        if (this.bValueChanged == false)
            return;

        let tot: number = 0;
        tot = this.Record.te_lodging_amt_aprvd;
        tot += this.Record.te_boarding_amt_aprvd;
        tot += this.Record.te_misc_amt_aprvd;
        tot += this.Record.te_conv_comp_car_amt_aprvd;
        tot += this.Record.te_conv_taxi_amt_aprvd;
        tot += this.Record.te_conv_auto_amt_aprvd;
        tot += this.Record.te_conv_others_amt_aprvd;
        tot += this.Record.te_travel_fare_amt_aprvd;
        tot = this.gs.roundNumber(tot, 0);
        this.Record.te_total_aprvd = tot;
    }

    SearchRecord(controlname: string) {

        this.loading = true;
        let SearchData = {
            table: 'travelrules',
            comp_code: '',
            grade_id: '',
            emp_id: ''
        };
        if (controlname == 'travelrules') {
            SearchData.table = 'travelrules';
            SearchData.comp_code = this.gs.globalVariables.comp_code;
            SearchData.grade_id = this.Record.te_grade_id;
            SearchData.emp_id = this.Record.te_emp_id;
        }

        this.ms.state.ErrorMessage = '';
        this.gs.SearchRecord(SearchData)
            .subscribe(response => {
                this.loading = false;
                if (this.gs.isBlank(this.Record.te_grade_id)) {
                    this.Record.te_grade_id = response.grade_id;
                    this.Record.te_grade_name = response.grade_name;
                    this.Record.rec_branch_code = response.br_code;
                }
                this.Record.te_travel_rules = '';
                this.TrRecord = new TravelRules();
                if (response.travelrules.length > 0) {
                    this.Record.te_travel_rules = response.travelrules;
                    this.TrRecord = JSON.parse(this.Record.te_travel_rules);
                }
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                });
    }

    PrintReceipt(_type: string, emailsent: any) {
        this.ms.state.ErrorMessage = ''

        if (this.ms.state.pkid.length <= 0) {
            this.ms.state.ErrorMessage = "\n\r | Invalid ID";
        }

        if (this.ms.state.ErrorMessage.length > 0) {
            alert(this.ms.state.ErrorMessage);
            return;
        }

        let SearchData = {
            type: '',
            pkid: '',
            report_folder: '',
            folderid: '',
            company_code: '',
            branch_code: '',
            emp_name: '',
            root_folder: ''
        }

        SearchData.type = _type;
        SearchData.pkid = this.ms.state.pkid;
        SearchData.report_folder = this.gs.globalVariables.report_folder;
        SearchData.company_code = this.gs.globalVariables.comp_code;
        SearchData.branch_code = this.gs.globalVariables.branch_code;
        SearchData.folderid = this.gs.getGuid();
        SearchData.emp_name = this.Record.te_emp_name;
        SearchData.root_folder = this.gs.defaultValues.root_folder;

        this.loading = true;
        this.ms.state.ErrorMessage = '';
        this.ms.PrintReceipt(SearchData)
            .subscribe(response => {
                this.loading = false;
                if (_type == 'MAIL') {
                    this.ms.state.AttachList = new Array<any>();
                    // this.ms.state.AttachList.push({ filename: response.filename, filetype: response.filetype, filedisplayname: response.filedisplayname, filesize: response.filesize });
                    for (let rec of response.filelist) {
                        this.ms.state.AttachList.push({ filename: rec.filename, filetype: rec.filetype, filedisplayname: rec.filedisplayname, filesize: rec.filesize });
                    }
                    this.ms.state.sSubject = response.subject;
                    this.ms.state.sMsg = response.msg;
                    this.ms.state.cc_ids = response.cc_id;
                    this.open(emailsent);
                } else
                    this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }

    ModifiedRecords(params: any) {
        var REC = this.ms.state.RecordList.find(rec => rec.te_pkid == params.sid);
        if (REC != null) {
            REC.te_approved_by = params.approved_by;
            REC.te_sanctioned_by = params.sanctioned_by;
            REC.te_rejected_by = params.rejected_by;
        }
        if (params.stype == "SAVE")
            this.Record.lock_record = true;
    }
    ShowDocuments(doc: any) {
        this.ms.state.ErrorMessage = '';
        this.open(doc);
    }
}