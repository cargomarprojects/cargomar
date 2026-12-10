
import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';

import { ActivatedRoute } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';

import { CostCenterm } from '../models/costcenterm';

import { CostCenterService } from '../services/costcenter.service';

import { SearchTable } from '../../shared/models/searchtable';


@Component({
  selector: 'app-costcenter',
  templateUrl: './costcenter.component.html',
    providers: [CostCenterService]
})
export class CostCenterComponent {
    // Local Variables 
    title = 'Cost Center Master';


    @Input() menuid: string = '';
    @Input() type: string = '';
    InitCompleted: boolean = false;
    menu_record: any;
    /// selectedRowIndex = 0;
    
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
   

    /// ErrorMessage = "";

    /// mode = '';
    /// pkid = '';


    

    // Array For Displaying List
    /// RecordList: CostCenterm[] = [];
    // Single Record for add/edit/view details
    Record: CostCenterm = new CostCenterm;

   // COMPRECORD: SearchTable = new SearchTable();

    constructor(
        public ms: CostCenterService,
        private route: ActivatedRoute,
        private gs: GlobalService
    ) {

        this.InitLov();

        // this.page_count = 0;
        // this.page_rows = 15;
        // this.page_current = 0;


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

        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record)
            this.title = this.menu_record.menu_name;

        this.LoadCombo();
        /// this.List("NEW");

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
       
    }

    InitLov() {

        //this.COMPRECORD = new SearchTable();
        //this.COMPRECORD.controlname = "BRANCH";
        //this.COMPRECORD.displaycolumn = "CODE";
        //this.COMPRECORD.type = "BRANCH";
        //this.COMPRECORD.id = "";
        //this.COMPRECORD.code = "";
    }

    LovSelected(_Record: SearchTable) {

      //if (_Record.controlname == "BRANCH") {
      //  this.Record.rec_branch_code = _Record.code;
      //}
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
            comp_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            cc_type: this.type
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

        this.Record = new CostCenterm();
        this.Record.cc_pkid = this.ms.state.pkid;
        this.Record.cc_code = '';
        this.Record.cc_name = '';
        this.Record.rec_branch_code = '';
        this.Record.rec_mode = this.ms.state.mode;

        this.InitLov();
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

    LoadData(_Record: CostCenterm) {
      this.Record = _Record;
    
        this.InitLov();

        this.Record.rec_mode = this.ms.state.mode;
    }


    // Save Data
    Save() {
        if (!this.allvalid())
            return;
        this.loading = true;
        this.ms.state.ErrorMessage = '';
        this.Record._globalvariables = this.gs.globalVariables;
        this.Record.cc_type = this.type;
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
        if (this.Record.cc_code.trim().length <= 0) {
            bret = false;
            sError = "Code Cannot Be Blank";
        }
        if (this.Record.cc_name.trim().length <= 0) {
            bret = false;
            sError += "\n\rName Cannot Be Blank";
        }
        
        if (bret === false)
            this.ms.state.ErrorMessage = sError;
        return bret;
    }

    RefreshList() {

        if (this.ms.state.RecordList == null)
            return;
        var REC = this.ms.state.RecordList.find(rec => rec.cc_pkid == this.Record.cc_pkid);
        if (REC == null) {
            this.ms.state.RecordList.push(this.Record);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.cc_code = this.Record.cc_code;
            REC.cc_name = this.Record.cc_name;
            REC.cc_type = this.type;
        }
    }

    Close() {
        this.ActionHandler('LIST', '');
        this.gs.ClosePage('home');
    }

    OnBlur(field: string) {
      switch (field) {
        case 'cc_code':
          {
            this.Record.cc_code = this.Record.cc_code.toUpperCase();
            break;
          }
        case 'cc_name':
          {
            this.Record.cc_name = this.Record.cc_name.toUpperCase();
            break;
          }
      }
    }
}
