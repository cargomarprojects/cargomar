import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Location } from '@angular/common';

import { ActivatedRoute } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';

import { Modulem } from '../models/modulem';

import { ModuleService } from '../services/module.service';

@Component({
    selector: 'app-module',
    templateUrl: './module.component.html',
    providers: [ModuleService]
})
export class ModuleComponent {
    // Local Variables 
    title = 'Module Master';
    loading = false;
    /// currentTab = 'LIST';
    /// selectedRowIndex = 0;
    
    /// searchstring = '';
    /// page_count = 0;
    /// page_current = 0;
    /// page_rows = 0;
    ///page_rowcount = 0;

    sub: any;
    urlid: string;
    @Input() menuid: string = '';
    type: string;

    /// ErrorMessage = "";
    
    /// mode = '';
    /// pkid = '';

    // Array For Displaying List
    /// RecordList: Modulem[] = [];
    // Single Record for add/edit/view details
    Record: Modulem = new Modulem  ;

    constructor(
        public ms: ModuleService,
        private location: Location,
        private route: ActivatedRoute,
        private gs: GlobalService
    ) {
        /// this.page_count = 0;
        /// this.page_rows = 10;
        /// this.page_current = 0;
        /// this.List("NEW");
        /// added below function to fetch module master menuid and type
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
    ActionHandler(action : string, id :string ) {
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
            rowtype: this.type,
            comp_code: this.gs.globalVariables.comp_code,
            searchstring: this.ms.state.searchstring.toUpperCase(),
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

        this.Record = new Modulem();
        this.Record.module_pkid = this.ms.state.pkid;
        this.Record.module_name = '';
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

    LoadData(_Record: Modulem) {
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
        if (this.Record.module_name.trim().length <= 0) {
            bret = false;
            sError += "\n\rName Cannot Be Blank";
        }

        //if (this.Record.user_password.trim().length <= 0) {
        //    bret = false;
        //    sError += "\n\rPassword Cannot Be Blank";
        //}

        if (bret) {
        }

        if (bret === false)
            this.ms.state.ErrorMessage = sError;
        return bret;
    }

    RefreshList() {

        if (this.ms.state.RecordList == null)
            return;

        var REC = this.ms.state.RecordList.find(rec => rec.module_pkid == this.Record.module_pkid);
        if (REC == null) {
            this.ms.state.RecordList.push(this.Record);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.module_name = this.Record.module_name;
            REC.module_order = this.Record.module_order;
        }
    }
    
    Close() {
        this.ActionHandler('LIST', '')
        this.gs.ClosePage('home');
    }


}
