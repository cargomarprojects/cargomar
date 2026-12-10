import { Component, Input } from '@angular/core';
import { Location } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';

import { User } from '../models/user';
import { Userd } from '../models/userd';

import { UserService } from '../services/user.service';
import { SearchTable } from '../../shared/models/searchtable';


@Component({
    selector: 'app-user',
    templateUrl: './user.component.html',
    providers: [UserService]
})
export class UserComponent {
    /*
    Ajith 19/06/2019 Page row increase to 50,server det added in list
    */
    // Local Variables 
    title = 'User Master';
    loading = false;
    @Input() menuid: string = '';
    @Input() type: string = '';
    /// currentTab = 'LIST';
    /// selectedRowIndex = 0;
    /// searchstring = '';
    /// page_count = 0;
    /// page_current = 0;
    /// page_rows = 0;
    /// page_rowcount = 0;
    /// lockstatus: string = "BOTH";

    modal: any;
    sub: any;
    urlid: string;

    /// ErrorMessage = "User Details";

    /// mode = '';
    /// pkid = '';
    bPrint = true;
    // Array For Displaying List
    /// RecordList: User[] = [];
    // Single Record for add/edit/view details
    Record: User = new User;

    RecordDet: Userd[] = [];
    RecDet: Userd = new Userd;

    SALESMANRECORD: SearchTable = new SearchTable();
    EMPRECORD: SearchTable = new SearchTable();

    constructor(
        private modalService: NgbModal,
        public ms: UserService,
        private location: Location,
        private route: ActivatedRoute,
        private gs: GlobalService
    ) {
        /// this.page_count = 0;
        /// this.page_rows = 50;
        /// this.page_current = 0;
        this.sub = this.route.queryParams.subscribe(params => {
            if (params["parameter"] != "") {
                var options = JSON.parse(params["parameter"]);
                this.menuid = options.menuid;
                this.type = options.type;
            }
        });
        this.InitLov();
        /// this.List("NEW");
    }

    // Init Will be called After executing Constructor
    ngOnInit() {
        this.ms.init(this.menuid, this.type);

        if (this.ms.state.mode == "ADD")
            this.ActionHandler('LIST', '');
        else if (this.ms.state.mode == "EDIT")
            this.ActionHandler('EDIT', this.ms.state.pkid)

        if(!this.ms.state.Initialized){
            this.List('NEW');
            this.ms.state.Initialized = true;
        }
    }
    // Destroy Will be called when this component is closed
    ngOnDestroy() {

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

        this.SALESMANRECORD = new SearchTable();
        this.SALESMANRECORD.controlname = "SALESMAN";
        this.SALESMANRECORD.displaycolumn = "NAME";
        this.SALESMANRECORD.type = "SALESMAN";
        this.SALESMANRECORD.id = "";
        this.SALESMANRECORD.code = "";
        this.SALESMANRECORD.name = "";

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
        if (_Record.controlname == "SALESMAN") {
            this.Record.user_sman_id = _Record.id;
            this.Record.user_sman_code = _Record.code;
            this.Record.user_sman_name = _Record.name;
        }
        if (_Record.controlname == "EMPLOYEE") {
            this.Record.user_emp_id = _Record.id;
            this.Record.user_emp_code = _Record.code;
            this.Record.user_emp_name = _Record.name;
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
            this.NewRecord();
        }
        else if (action === 'EDIT') {
            this.ms.state.currentTab = 'DETAILS';
            this.ms.state.mode = 'EDIT';
            this.ms.state.pkid = id;
            this.GetRecord(id);
        }
    }

    // Query List Data
    List(_type: string) {

        this.loading = true;

        let SearchData = {
            type: _type,
            searchstring: this.ms.state.searchstring.toUpperCase(),
            comp_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            report_folder: this.gs.globalVariables.report_folder,
            lockstatus: this.ms.state.lockstatus,
            page_count: this.ms.state.page_count,
            page_current: this.ms.state.page_current,
            page_rows: this.ms.state.page_rows,
            page_rowcount: this.ms.state.page_rowcount
        };

        this.ms.state.selectedRowIndex = 0;
        this.restoreRowPosition();
        this.ms.state.ErrorMessage = '';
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
                });
    }

    Downloadfile(filename: string, filetype: string, filedisplayname: string) {
        this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
    }


    NewRecord() {

        this.ms.state.pkid = this.gs.getGuid();

        this.Record = new User();
        this.Record.user_pkid = this.ms.state.pkid;
        this.Record.user_code = '';
        this.Record.user_name = '';
        this.Record.user_password = '';
        this.Record.user_email = '';
        this.Record.user_sman_id = '';
        this.Record.user_sman_code = '';
        this.Record.user_sman_name = '';
        this.Record.user_email_pwd = '';
        this.Record.user_local_server = '';
        this.Record.user_tp_code = '';
        this.Record.user_tp_name = '';
        this.Record.user_dsc_slno = '';
        this.Record.rec_mode = this.ms.state.mode;
        this.Record.user_branch_user = true;
        this.Record.user_show_payroll = false;
        this.Record.user_is_coreteam = false;
        this.Record.user_emp_id = '';
        this.Record.user_emp_code = '';
        this.Record.user_emp_name = '';
        this.Record.rec_locked = false;
        this.Record.user_remarks = '';
        this.Record.user_tp_type = '';
        this.Record.user_short_name = '';
        this.Record.user_otp_enabled = false;

        this.RecordDet = [];    /// to restet branch selection list
        this.InitLov();
    }

    // Load a single Record for VIEW/EDIT
    GetRecord(Id: string) {
        this.loading = true;

        let SearchData = {
            pkid: Id,
            comp_id: this.gs.globalVariables.comp_pkid
        };

        this.ms.state.ErrorMessage = '';
        this.ms.GetRecord(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.LoadData(response.record);
                this.RecordDet = response.recorddet; 
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                });
    }

    LoadData(_Record: User) {
        this.Record = _Record;
        this.Record.rec_mode = this.ms.state.mode;
        this.InitLov();
        this.SALESMANRECORD.id = this.Record.user_sman_id;
        this.SALESMANRECORD.code = this.Record.user_sman_code;
        this.SALESMANRECORD.name = this.Record.user_sman_name;
        this.EMPRECORD.id = this.Record.user_emp_id;
        this.EMPRECORD.code = this.Record.user_emp_code;
        this.EMPRECORD.name = this.Record.user_emp_name;
    }

    // Save Data
    Save() {
        if (!this.allvalid())
            return;
        this.loading = true;
        this.ms.state.ErrorMessage = '';

        this.Record.RecordDet = this.RecordDet;

        this.Record._globalvariables = this.gs.globalVariables;

        this.ms.Save(this.Record)
            .subscribe(response => {
                this.loading = false;
                this.ms.state.ErrorMessage = "Save Complete";
                this.ms.state.mode = 'EDIT';
                this.Record.rec_mode = this.ms.state.mode;
                this.RefreshList();
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);

                });
    }

    allvalid() {
        let sError: string = "";
        let bret: boolean = true;
        this.ms.state.ErrorMessage = '';
        if (this.Record.user_code.trim().length <= 0) {
            bret = false;
            sError = "Code Cannot Be Blank";
        }
        if (this.Record.user_name.trim().length <= 0) {
            bret = false;
            sError += "\n\rName Cannot Be Blank";
        }
        if (this.Record.user_short_name.trim().length <= 0) {
            bret = false;
            sError += "\n\rShort Name Cannot Be Blank";
        }
        //if (this.Record.user_password.trim().length <= 0) {
        //    bret = false;
        //    sError += "\n\rPassword Cannot Be Blank";
        //}

        if (bret) {
            this.Record.user_code = this.Record.user_code.toUpperCase().replace(' ', '');
            this.Record.user_name = this.Record.user_name.toUpperCase().trim();
            this.Record.user_short_name = this.Record.user_short_name.toUpperCase().trim();
            this.Record.user_password = this.Record.user_password.toUpperCase().trim();
            this.Record.user_tp_code = this.Record.user_tp_code.toUpperCase().trim();
            this.Record.user_remarks = this.Record.user_remarks.toUpperCase().trim();
        }

        if (bret === false)
            this.ms.state.ErrorMessage = sError;
        return bret;
    }

    RefreshList() {

        if (this.ms.state.RecordList == null)
            return;

        var REC = this.ms.state.RecordList.find(rec => rec.user_pkid == this.Record.user_pkid);
        if (REC == null) {
            this.ms.state.RecordList.push(this.Record);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.user_code = this.Record.user_code;
            REC.user_name = this.Record.user_name;
            REC.user_email = this.Record.user_email;
            REC.user_sman_name = this.Record.user_sman_name;
            REC.rec_locked = this.Record.rec_locked;
            REC.user_remarks = this.Record.user_remarks;
            REC.user_show_payroll = this.Record.user_show_payroll;
            REC.user_short_name = this.Record.user_short_name;
            REC.user_otp_enabled = this.Record.user_otp_enabled;
        }
    }

    Close() {
        this.ActionHandler('LIST', '');
        this.gs.ClosePage('home');
    }

    ShowUpdate(dscupdt: any, _rec: Userd) {
        this.ms.state.ErrorMessage = '';
        this.RecDet = _rec;
        this.open(dscupdt);
    }

    ModifiedRecords(params: any) {

        if (params.saction == "SAVE") {

        }
        this.modal.close();
    }
    open(content: any) {
        this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
    }

    OnBlur(field: string) {

        if (field == 'user_code') {
            this.Record.user_code = this.Record.user_code.toUpperCase();
        }

        if (field == 'user_name') {
            this.Record.user_name = this.Record.user_name.toUpperCase();
            if (this.gs.isBlank(this.Record.user_short_name))
                this.Record.user_short_name = this.Record.user_name;
        }

        if (field == 'user_short_name') {
            this.Record.user_short_name = this.Record.user_short_name.toUpperCase();
        }

    }
}
