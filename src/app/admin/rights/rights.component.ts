import { Component, ViewChild, OnInit, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { GlobalService } from '../../core/services/global.service';

import { RightsService } from '../services/rights.service';

import { User } from '../models/user';

import { Modulem } from '../models/modulem';

import { UserRights } from '../models/userrights';

import { UserRights_VM } from '../models/userrights';

import { SearchTable } from '../../shared/models/searchtable';

@Component({
    selector: 'app-rights',
    templateUrl: './rights.component.html',
    providers: [RightsService]
})

export class RightsComponent {

    /*
Ajith 31/05/2019 copy user rights from one user to another implemented
*/
    title = 'User Rights';

    @Input() menuid: string = '';
    @Input() type: string = '';
    /// currentTab = "LIST";

    /// ErrorMessage: string = "";


    /// searchstring: string = '';
    sub: any;
    module_name: string = '';

    branch_id: string = '';
    user_id: string = '';
    user_name: string = '';
    branch_name: string = '';

    copyto_userid: string = '';
    copyto_usercode: string = '';
    copyto_username: string = '';
    copyto_branch_id: string = '';
    copyto_branch_code: string = '';
    copyto_menu_name: string = '';

    /// page_count: number = 0;
    /// page_current: number = 0;
    /// page_rows: number = 50;
    /// page_rowcount: number = 0;


    rec_version: string = "1";

    /// RecordMast: User[] = [];

    RecordList: UserRights[] = [];

    ModuleList: Modulem[] = [];

    BranchList: any[] = [];
    UserList: any[] = [];
    USERRECORD: SearchTable = new SearchTable();
    BRRECORD: SearchTable = new SearchTable();
    loading = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        /// public rightsService: RightsService,
        public ms: RightsService,   // changes rightsService to ms
        private gs: GlobalService
    ) {
        this.sub = this.route.queryParams.subscribe(params => {
            if (params["parameter"] != "") {
                var options = JSON.parse(params["parameter"]);
                this.menuid = options.menuid;
                this.type = options.type;
            }
        });
        /// this.page_count = 0;
        /// this.page_current = 0;
        this.InitLov();
        /// this.List('NEW');
    }
// Init Will be called After executing Constructor
    ngOnInit() {
        this.copyto_menu_name = '';
        this.ms.init(this.menuid, this.type);

        if(!this.ms.state.Initialized){
            this.List('NEW');
            this.ms.state.Initialized = true;
        }
        /// for now both new/edit shows list screen itself
        if (this.ms.state.currentTab == "DETAILS")
            this.ActionHandler('LIST', '');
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
        this.USERRECORD = new SearchTable();
        this.USERRECORD.controlname = "USER";
        this.USERRECORD.displaycolumn = "NAME";
        this.USERRECORD.type = "USER";
        this.USERRECORD.where = "";
        this.USERRECORD.id = "";
        this.USERRECORD.code = "";
        this.USERRECORD.name = "";

        this.BRRECORD = new SearchTable();
        this.BRRECORD.controlname = "BRANCH";
        this.BRRECORD.displaycolumn = "CODE";
        this.BRRECORD.type = "BRANCH";
        this.BRRECORD.id = "";
        this.BRRECORD.code = "";
    }
    LovSelected(_Record: SearchTable) {

        if (_Record.controlname == "USER") {
            this.copyto_userid = _Record.id;
            this.copyto_usercode = _Record.code;
            this.copyto_username = _Record.name;
        }
        if (_Record.controlname == "BRANCH") {
            this.copyto_branch_id = _Record.id;
            this.copyto_branch_code = _Record.code;
        }
    }
    List(_type: string) {

        this.ms.state.currentTab = 'LIST';

        this.ms.state.ErrorMessage = "";

        let SearchData = {
            type: _type,
            rowtype: _type,
            comp_code: this.gs.globalVariables.comp_code,
            searchstring: this.ms.state.searchstring.toUpperCase(),
            page_count: this.ms.state.page_count,
            page_current: this.ms.state.page_current,
            page_rows: this.ms.state.page_rows,
            page_rowcount: this.ms.state.page_rowcount
        };

        this.ms.state.selectedRowIndex = 0;
        this.restoreRowPosition();
        this.loading = true;
        this.ms.List(SearchData)
            .subscribe(response => {
                this.ms.state.RecordMast = response.list;
                this.ms.state.page_count = response.page_count;
                this.ms.state.page_current = response.page_current;
                this.ms.state.page_rowcount = response.page_rowcount;
                this.loading = false;
            },
                error => {
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    this.loading = false;
                    alert(this.ms.state.ErrorMessage);
                }
            );
    }

    RightsList(_type: string, _Rec: User) {

        this.ms.state.currentTab = 'DETAILS';
        this.ms.state.ErrorMessage = "";

        if (_type == "NEW" || _type == "FIRST")
            this.ms.state.page_current = 1;
        if (_type == "PREV" && this.ms.state.page_current > 1)
            this.ms.state.page_current--;
        if (_type == "NEXT" && this.ms.state.page_current < this.ms.state.page_count)
            this.ms.state.page_current++;
        if (_type == "LAST")
            this.ms.state.page_current = this.ms.state.page_count;

        this.ms.state.RecordDet = _Rec; // to save user record detail
        this.user_name = _Rec.user_name;
        this.branch_name = _Rec.user_branch_name;
        this.user_id = _Rec.user_pkid;
        this.branch_id = _Rec.user_branch_id;

        let SearchData = {
            type: _type,
            searchstring: this.ms.state.searchstring,
            comp_code: this.gs.globalVariables.comp_code,
            branchid: _Rec.user_branch_id,
            userid: _Rec.user_pkid,
        };

        this.loading = true;
        this.ms.RightsList(SearchData)
            .subscribe(response => {
                this.RecordList = response.list;
                this.ModuleList = response.modules;
                this.module_name = '';
                this.ModuleList.forEach(rec => {
                    if (this.module_name == '')
                        this.module_name = rec.module_name;
                });
                this.loading = false;
                this.ms.state.ErrorMessage = "";
                
            },
                error => {
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    this.loading = false;
                    alert(this.ms.state.ErrorMessage);
                }
            );
    }

    ActionHandler(action: string, id: string) {

        this.ms.state.ErrorMessage = '';
        if (action == 'LIST') {
            this.ms.state.currentTab = 'LIST';
            this.restoreRowPosition();
        }
        else {
            this.ms.state.currentTab = 'DETAILS';
        }
    }
    /// ActionHandler(action: string, rec?: User) {
    ///     this.ms.state.ErrorMessage = '';
    ///     if (action == 'LIST') {
    ///         this.ms.state.mode = '';
    ///         this.ms.state.pkid = '';
    ///         this.ms.state.currentTab = 'LIST';
    ///         this.restoreRowPosition();
    ///     }
    ///     else if (action === 'EDIT') {
    ///         this.ms.state.currentTab = 'DETAILS';
    ///         this.ms.state.mode = 'EDIT';
    ///         this.ms.state.pkid = rec!.user_pkid;
    ///         this.RightsList('NEW', rec!);
    ///     }
    /// }


    Save() {
        this.loading = true;

        this.ms.state.ErrorMessage = "";
        let VM = new UserRights_VM;

        VM.userRights = this.RecordList;
        VM.globalvariables = this.gs.globalVariables;

        this.ms.Save(VM)
            .subscribe(response => {
                this.ms.state.ErrorMessage = "Save Complete";
                this.loading = false;
                alert(this.ms.state.ErrorMessage);
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                }
            );
    }

    Return2Parent() {
        this.ActionHandler('LIST', '');
    }

    Close() {
        this.ActionHandler('LIST', '');
        this.gs.ClosePage('home');
    }

    Copy() {
        this.ms.state.ErrorMessage = "";
        if (this.copyto_userid.length <= 0) {
            this.ms.state.ErrorMessage += "| Please select a user and continue....... ";
        }

        if (this.ms.state.ErrorMessage.length > 0) {
            alert(this.ms.state.ErrorMessage);
            return;
        }

        let Msg: string = "";

        Msg = "Do you want to Copy Rights of " + this.user_name + " to " + this.copyto_username + " of ";
        if (this.copyto_branch_code.length > 0)
            Msg += this.copyto_branch_code;
        else
            Msg += " ALL ";
        Msg += " Branch";

        if (!confirm(Msg)) {
            return;
        }

        this.loading = true;
        let VM = new UserRights_VM;
        VM.userRights = this.RecordList;
        VM.globalvariables = this.gs.globalVariables;
        VM.copyto_user_id = this.copyto_userid;
        VM.copyto_branch_id = this.copyto_branch_id;
        VM.copyto_menu_name = this.copyto_menu_name;

        this.ms.CopyRights(VM)
            .subscribe(response => {
                this.ms.state.ErrorMessage = "Save Complete";
                this.loading = false;
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                }
            );
    }

    Removerights() {
        this.ms.state.ErrorMessage = "";
        if (this.user_id.length <= 0 || this.branch_id.length<=0) {
            this.ms.state.ErrorMessage += "| Please select a user and continue....... ";
        }

        if (this.ms.state.ErrorMessage.length > 0) {
            alert(this.ms.state.ErrorMessage);
            return;
        }

        let Msg: string = "";

        Msg = "Do you want to Remove All Rights of " + this.user_name + " - " + this.branch_name;

        if (!confirm(Msg)) {
            return;
        }

        let SearchData = {
            comp_code: this.gs.globalVariables.comp_code,
            branchid: this.branch_id,
            userid: this.user_id,
        };

        this.loading = true;
        this.ms.RemoveRights(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.ms.state.ErrorMessage = "Successfully Removed";
                this.ms.state.currentTab = 'LIST';
            },
                error => {
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    this.loading = false;
                    alert(this.ms.state.ErrorMessage);
                }
            );
    }



}


