import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';
import { Param } from '../../master/models/param';
import { Menum } from '../models/menum';
import { Modulem } from '../models/modulem';
import { MenuService } from '../services/menu.service';
//EDIT-AJITH-13-11-2021

@Component({
    selector: 'app-menu',
    templateUrl: './menu.component.html',
    providers: [MenuService]
})
export class MenuComponent {
    // Local Variables 
    title = 'MENU MASTER';
    loading = false;
    @Input() menuid: string = '';
    @Input() type: string = '';
    /// currentTab = 'LIST';

    /// searchstring = '';
    /// page_count = 0;
    /// page_current = 0;
    /// page_rows = 0;
    /// page_rowcount = 0;

    sub: any;
    urlid: string;

    /// selectedRowIndex = 0;

    /// ErrorMessage = "User Details";

    /// mode = '';
    /// pkid = '';

    // Modules List
    ModuleList: Modulem[] = [];
    GroupList: Param[] = [];
    // Array For Displaying List
    /// RecordList: Menum[] = [];
    // Single Record for add/edit/view details
    Record: Menum = new Menum;

    constructor(
        public ms: MenuService,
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
        this.LoadCombo();
        //this.List("NEW"); this is moved to LoadCombo Function
    }

    // Init Will be called After executing Constructor
    ngOnInit() {
        this.ms.init(this.menuid, this.type);

        if(!this.ms.state.Initialized){
            this.List('NEW');
            this.ms.state.Initialized = true;
        }

        if (this.ms.state.mode == "ADD")
            this.ActionHandler('LIST', '');
        else if (this.ms.state.mode == "EDIT")
            this.ActionHandler('EDIT', this.ms.state.pkid)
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

    LoadCombo() {

        this.loading = true;
        let SearchData = {
            type: 'type',
            comp_code: this.gs.globalVariables.comp_code
        };

        this.ms.state.ErrorMessage = '';
        this.ms.LoadDefault(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.ModuleList = response.modules;
                this.GroupList = response.grouplist;
                /// this.List("NEW");
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                });
    }


    // Query List Data
    List(_type: string) {

        this.loading = true;

        let SearchData = {
            type: _type,
            searchstring: this.ms.state.searchstring.toUpperCase(),
            comp_code: this.gs.globalVariables.comp_code,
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
                this.ms.state.RecordList = response.list;
                this.ms.state.page_count = response.page_count;
                this.ms.state.page_current = response.page_current;
                this.ms.state.page_rowcount = response.page_rowcount;
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                });
    }

    NewRecord() {

        this.ms.state.pkid = this.gs.getGuid();

        this.Record = new Menum();
        this.Record.menu_pkid = this.ms.state.pkid;
        this.Record.menu_code = '';
        this.Record.menu_name = '';
        this.Record.menu_route1 = '';
        this.Record.menu_type = '';
        this.Record.menu_module_id = '';
        this.Record.menu_module_name = '';
        this.Record.menu_group_id = '';
        this.Record.menu_group_name = '';
        this.Record.menu_newsoftware = false;
        this.Record.menu_displayed = false;
        this.Record.rec_mode = this.ms.state.mode;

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
                });
    }

    LoadData(_Record: Menum) {
        this.Record = _Record;
        this.Record.rec_mode = this.ms.state.mode;
    }


    // Save Data
    Save() {
        if (!this.allvalid())
            return;
        this.loading = true;
        this.ms.state.ErrorMessage = '';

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
        if (this.Record.menu_code.trim().length <= 0) {
            bret = false;
            sError = "Code Cannot Be Blank";
        }
        if (this.Record.menu_name.trim().length <= 0) {
            bret = false;
            sError += "\n\rName Cannot Be Blank";
        }

        //if (this.Record.user_password.trim().length <= 0) {
        //    bret = false;
        //    sError += "\n\rPassword Cannot Be Blank";
        //}

        if (bret) {
            this.Record.menu_code = this.Record.menu_code.toUpperCase().replace(' ', '');
            this.Record.menu_name = this.Record.menu_name.trim();
        }

        if (bret === false)
            this.ms.state.ErrorMessage = sError;
        return bret;
    }

    RefreshList() {

        if (this.ms.state.RecordList == null)
            return;

        var REC = this.ms.state.RecordList.find(rec => rec.menu_pkid == this.Record.menu_pkid);
        if (REC == null) {
            this.Record.menu_module_name = this.ModuleList.find(row => row.module_pkid == this.Record.menu_module_id).module_name;
            this.Record.menu_group_name = this.GroupList.find(row => row.param_pkid == this.Record.menu_group_id).param_name;
            this.ms.state.RecordList.push(this.Record);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.menu_code = this.Record.menu_code;
            REC.menu_name = this.Record.menu_name;
            REC.menu_route1 = this.Record.menu_route1;
            REC.menu_route2 = this.Record.menu_route2;
            REC.menu_order = this.Record.menu_order;
            REC.menu_module_name = this.ModuleList.find(row => row.module_pkid == this.Record.menu_module_id).module_name;
            REC.menu_group_name = this.GroupList.find(row => row.param_pkid == this.Record.menu_group_id).param_name;
        }
    }

    Close() {
        this.ActionHandler('LIST', '');
        this.gs.ClosePage('home');
    }



}
