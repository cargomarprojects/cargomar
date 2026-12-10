import { Component, Input, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { MailList } from '../models/maillist';
import { MailListService } from '../services/maillist.service';
import { SearchTable } from '../../shared/models/searchtable';
import { Param } from '../../master/models/param';
//EDIT-AJITH-24-09-2021

@Component({
    selector: 'app-maillist',
    templateUrl: './maillist.component.html',
    providers: [MailListService]
})
export class MailListComponent {
    // Local Variables 
    title = 'Mail Details';

    //   @ViewChild('addressComponent') addressComponent: any;


    mdate: string;

    @Input() menuid: string = '';
    @Input() type: string = '';
    InitCompleted: boolean = false;
    menu_record: any;

    disableSave = true;
    loading = false;
    bPrint = false;
    /// currentTab = 'LIST';

    /// searchstring = '';
    /// searchtype = 'SHIPMENT-TRACKING';
    /// page_count = 0;
    /// page_current = 0;
    /// page_rows = 0;
    /// page_rowcount = 0;

    sub: any;
    urlid: string;

    controlname = "CUSTOMER";
    tabletype = "CUSTOMER";
    // subtype = "";
    // displaydata = "";
    // where = "";

    /// ErrorMessage = "";
    /// InfoMessage = "";

    /// mode = '';
    /// pkid = '';

    CUSTRECORD: SearchTable = new SearchTable();
    USERRECORD: SearchTable = new SearchTable();
    // Array For Displaying List
    /// RecordList: MailList[] = [];
    // Single Record for add/edit/view details
    Record: MailList = new MailList;
    MailingList: Param[] = [];

    constructor(
        public ms: MailListService,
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
        this.ms.init(this.menuid, this.type)
        if (this.ms.state.mode == "ADD")
            this.ActionHandler('LIST', '');
        else if (this.ms.state.mode == "EDIT")
            this.ActionHandler('EDIT', this.ms.state.pkid)

        if(!this.ms.state.Initialized){
            this.List('NEW');
            this.ms.state.Initialized = true;
        }
    }

    InitComponent() {

        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record) {
            this.title = this.menu_record.menu_name;
            this.bPrint = this.menu_record.rights_print;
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

        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';
        this.ms.LoadDefault(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.MailingList = response.mailinglist;
                /// this.List("NEW");
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = JSON.parse(error._body).Message;
                    alert(this.ms.state.ErrorMessage);
                });

    }
    InitLov(_type: string = '') {

        if (_type == '' || _type == 'CUST') {
            this.CUSTRECORD = new SearchTable();
            this.CUSTRECORD.controlname = this.controlname;
            this.CUSTRECORD.displaycolumn = "CODE";
            this.CUSTRECORD.type = this.tabletype;
            this.CUSTRECORD.id = "";
            this.CUSTRECORD.code = "";
            this.CUSTRECORD.name = "";
        }

        if (_type == '' || _type == 'USER') {
            this.USERRECORD = new SearchTable();
            this.USERRECORD.controlname = "USER";
            this.USERRECORD.displaycolumn = "NAME";
            this.USERRECORD.type = "USER";
            this.USERRECORD.id = "";
            this.USERRECORD.code = "";
            this.USERRECORD.name = "";
        }
    }

    LovSelected(_Record: any) {
        if (_Record.controlname == "USER") {
            this.Record.ml_from_user_id = _Record.id;
            this.Record.ml_from_user_code = _Record.code;
            this.Record.ml_from_user_name = _Record.name;
        } else {
            this.Record.ml_cust_id = _Record.id;
            this.Record.ml_cust_code = _Record.code;
            this.Record.ml_cust_name = _Record.name;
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
        return this.disableSave;
    }

    // Query List Data
    List(_type: string) {

        this.loading = true;

        let SearchData = {
            type: _type,
            rowtype: this.type,
            searchstring: this.ms.state.searchstring.toUpperCase(),
            searchtype: this.ms.state.searchtype,
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            page_count: this.ms.state.page_count,
            page_current: this.ms.state.page_current,
            page_rows: this.ms.state.page_rows,
            page_rowcount: this.ms.state.page_rowcount,
            report_folder: this.gs.globalVariables.report_folder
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

        this.ms.state.pkid = this.gs.getGuid();

        this.Record = new MailList();
        this.Record.ml_pkid = this.ms.state.pkid;
        this.Record.ml_type = 'SHIPMENT-TRACKING';
        this.Record.ml_cust_id = '';
        this.Record.ml_cust_code = '';
        this.Record.ml_cust_name = '';
        this.Record.ml_cust_type = 'CUSTOMER';
        this.Record.ml_to_ids = '';
        this.Record.ml_cc_ids = '';
        this.Record.ml_bcc_ids = '';
        this.Record.ml_from_user_code = '';
        this.Record.ml_from_user_id = '';
        this.Record.ml_from_user_name = '';
        this.Record.rec_mode = this.ms.state.mode;
        this.Record.rec_locked = false;
        this.Record.ml_remarks = '';
        this.controlname = "CUSTOMER";
        this.tabletype = "CUSTOMER";
        this.InitLov();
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

    LoadData(_Record: MailList) {
        this.Record = _Record;
        this.Record.rec_mode = this.ms.state.mode;
        this.controlname = this.Record.ml_cust_type;
        this.tabletype = this.Record.ml_cust_type;
        this.InitLov();
        this.CUSTRECORD.id = this.Record.ml_cust_id;
        this.CUSTRECORD.code = this.Record.ml_cust_code;
        this.CUSTRECORD.name = this.Record.ml_cust_name;
        this.USERRECORD.id = this.Record.ml_from_user_id;
        this.USERRECORD.code = this.Record.ml_from_user_code;
        this.USERRECORD.name = this.Record.ml_from_user_name;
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

        if (this.Record.ml_to_ids.trim().length <= 0 && this.Record.ml_cc_ids.trim().length <= 0 && this.Record.ml_bcc_ids.trim().length <= 0) {
            bret = false;
            sError = " | Mail IDs not Found";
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
        var REC = this.ms.state.RecordList.find(rec => rec.ml_pkid == this.Record.ml_pkid);
        if (REC == null) {
            this.ms.state.RecordList.push(this.Record);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.ml_to_ids = this.Record.ml_to_ids;
            REC.ml_cc_ids = this.Record.ml_cc_ids;
            REC.ml_bcc_ids = this.Record.ml_bcc_ids;
            REC.ml_cust_name = this.Record.ml_cust_name;
            REC.ml_cust_type = this.Record.ml_cust_type;
            REC.ml_remarks = this.Record.ml_remarks;
        }
    }


    OnBlur(field: string) {
        // if (field == 'ritc_code') {
        //   this.Record.ritc_code = this.GetSpaceTrim(this.Record.ritc_code.trim()).newstr.toUpperCase();
        // }
        if (field == 'ml_cust_name') {
            this.Record.ml_cust_name = this.Record.ml_cust_name.toUpperCase();
        }

        if (field == 'searchstring') {
            this.ms.state.searchstring = this.ms.state.searchstring.toUpperCase();
        }
        if (field == 'ml_remarks') {
            this.Record.ml_remarks = this.Record.ml_remarks.toUpperCase();
        }


    }
    OnChange(field: string) {
        if (field == 'ml_cust_type') {
            this.Record.ml_cust_id = '';
            this.Record.ml_cust_code = '';
            this.Record.ml_cust_name = '';
            this.controlname = this.Record.ml_cust_type;
            this.tabletype = this.Record.ml_cust_type;
            this.InitLov('CUST');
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


}
