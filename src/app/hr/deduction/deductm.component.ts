import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { Deductm } from '../models/deductm';
import { DeductmService } from '../services/deductm.service';
import { SearchTable } from '../../shared/models/searchtable';

@Component({
    selector: 'app-deductm',
    templateUrl: './deductm.component.html',
    providers: [DeductmService]
})
export class DeductmComponent {
    // Local Variables 
    title = 'DEDUCTION MASTER';

    @Input() menuid: string = '';
    @Input() type: string = '';
    InitCompleted: boolean = false;
    menu_record: any;
    /// selectedRowIndex = 0;

    /// bpending: boolean = false;
    /// bmonthlydeduction: boolean = false;
    public hidemondeductList: boolean = false;
    bChanged: boolean;
    disableSave = true;
    loading = false;
    /// currentTab = 'LIST';
    bPrint: boolean = false;
    /// searchstring = '';
    searchstring2 = '';

    /// page_count = 0;
    /// page_current = 0;
    /// page_rows = 0;
    /// page_rowcount = 0;

    sub: any;
    urlid: string;
    lock_record: boolean = false;
    modal: any;

    /// ErrorMessage = "";
    /// InfoMessage = "";
    emp_id: string = '';
    emp_code: string = '';
    emp_name: string = '';
    salyear: number;
    salmonth: number;

    /// mode = '';
    /// pkid = '';
    // Array For Displaying List
    /// RecordList: Deductm[] = [];
    // Single Record for add/edit/view details
    RecordList2: Deductm[] = [];
    EMPRECORD: SearchTable = new SearchTable();

    constructor(
        private modalService: NgbModal,
        public ms: DeductmService,
        private route: ActivatedRoute,
        private gs: GlobalService
    ) {
        /// this.page_count = 0;
        /// this.page_rows = 30;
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
        //new change start
        this.ms.init(this.menuid, this.type);

        if (this.ms.state.mode == "ADD")
        this.ActionHandler('LIST', '', '');
        else if (this.ms.state.mode == "EDIT")
        this.ActionHandler('LIST', '', '');

        if(!this.ms.state.Initialized){
            this.List('NEW');
            this.ms.state.Initialized = true;
        }
        //new change end
    }

    InitComponent() {
        this.bPrint = false;
        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record) {
            this.title = this.menu_record.menu_name;
            if (this.menu_record.rights_print)
                this.bPrint = true;
        }
        this.InitLov();
        if (this.gs.defaultValues.today.trim() != "") {
            var tempdt = this.gs.defaultValues.today.split('-');
            this.salyear = +tempdt[0];
            this.salmonth = +tempdt[1];
        }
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

    InitLov() {

        this.EMPRECORD = new SearchTable();
        this.EMPRECORD.controlname = "EMPLOYEE";
        this.EMPRECORD.displaycolumn = "CODE";
        this.EMPRECORD.type = "EMPLOYEE";
        this.EMPRECORD.where = "";
        this.EMPRECORD.id = ""
        this.EMPRECORD.code = "";
        this.EMPRECORD.name = "";
    }

    LovSelected(_Record: SearchTable) {
        if (_Record.controlname == "EMPLOYEE") {
            this.emp_id = _Record.id;
            this.emp_code = _Record.code;
            this.emp_name = _Record.name;
        }
    }

    //function for handling LIST/NEW/EDIT Buttons
    ActionHandler(action: string, id: string, _deductm: any) {
        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';
        if (action == 'LIST') {
            this.ms.state.mode = '';
            this.ms.state.pkid = '';
            this.ms.state.currentTab = 'LIST';
            this.restoreRowPosition();
        }
        else if (action === 'ADD') {

            this.ms.state.pkid = this.gs.getGuid();
            this.ms.state.mode = 'ADD';
            this.open(_deductm);
        }
        else if (action === 'EDIT') {
            this.ms.state.pkid = id;
            this.ms.state.mode = 'EDIT';
            this.open(_deductm);
        }
        else if (action === 'PROCESS') {
            this.ms.state.mode = '';
            this.ms.state.pkid = '';
            this.ms.state.currentTab = 'PROCESS';
        }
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
            report_folder: this.gs.globalVariables.report_folder,
            bpending: this.ms.state.bpending,
            bmonthlydeduction:this.ms.state.bmonthlydeduction,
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
                if (_type == 'EXCEL')
                    this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
                else {
                    this.hidemondeductList=this.ms.state.bmonthlydeduction;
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

    OnBlur(field: string) {
        // if (field == 'ded_paid_amt') {
        //     this.Record.ded_paid_amt = this.gs.roundNumber(this.Record.ded_paid_amt, 2);
        //     this.FindInstallments();
        // }
        // if (field == 'ded_mon_amt') {
        //     this.Record.ded_mon_amt = this.gs.roundNumber(this.Record.ded_mon_amt, 2);
        //     this.FindInstallments();
        // }
        // if (field == 'ded_tot_months') {
        //     this.Record.ded_tot_months = this.gs.roundNumber(this.Record.ded_tot_months, 0);
        // }
        if (field == 'searchstring') {
            this.ms.state.searchstring = this.ms.state.searchstring.toUpperCase();
        }
        if (field == 'searchstring2') {
            this.searchstring2 = this.searchstring2.toUpperCase();
        }
    }

    Close() {
        this.gs.ClosePage('home');
    }

    open(content: any) {
        this.modal = this.modalService.open(content,{ backdrop: 'static', keyboard: true});
    }

    ModifiedRecords(params: any) {
        if (params.saction == "SAVE") {
            this.RefreshList(params.rec);
        }
        this.modal.close();
    }

    RefreshList(_rec: Deductm) {
        if (this.ms.state.RecordList == null)
            return;
        var REC = this.ms.state.RecordList.find(rec => rec.ded_pkid == _rec.ded_pkid);
        if (REC == null) {
            this.ms.state.RecordList.push(_rec);
            this.ms.state.selectedRowIndex = this.ms.state.RecordList.length - 1;
        }
        else {
            REC.ded_emp_code = _rec.ded_emp_code;
            REC.ded_emp_name = _rec.ded_emp_name;
            REC.ded_start_date = _rec.ded_start_date;
            REC.ded_type = _rec.ded_type;
            REC.ded_paid_amt = _rec.ded_paid_amt;
            REC.ded_mon_amt = _rec.ded_mon_amt;
            REC.ded_tot_months = _rec.ded_tot_months;
            REC.ded_collected_amt = _rec.ded_collected_amt;
            REC.ded_bal_amt = _rec.ded_bal_amt;
            REC.ded_closed = _rec.ded_closed;
        }
    }
    Removededuction(_ded_pkid: string,_empnam: string, _type: string, _startdate: string) {
        if (!confirm("Do you want to Delete " + _type + " of " + _empnam + ", Dated " + _startdate)) {
            return;
        }
        this.RemoveRecord(_ded_pkid);
    }

    RemoveRecord(Id: string) {
        this.loading = true;
        let SearchData = {
            rowtype: this.type,
            type: '',
            pkid: Id,
            comp_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code,
            user_code: this.gs.globalVariables.user_code,
        };

        this.ms.state.ErrorMessage = '';
        this.ms.state.InfoMessage = '';
        this.ms.DeleteRecord(SearchData)
            .subscribe(response => {
                this.loading = false;
                this.ms.state.RecordList.splice(this.ms.state.RecordList.findIndex(rec => rec.ded_pkid == Id), 1);
                alert("Removed Successfully");
            },
                error => {
                    this.loading = false;
                    this.ms.state.ErrorMessage = this.gs.getError(error);
                    alert(this.ms.state.ErrorMessage);
                });
    }
}
