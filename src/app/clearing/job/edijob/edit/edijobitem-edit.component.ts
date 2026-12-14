import { Component, Input, Output, OnInit, OnDestroy, EventEmitter } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';

import { GlobalService } from '../../../../core/services/global.service';
import { EdiJob, EdiJobInvoicem, EdiJobPacking, EdiJobItem } from '../../../models/edijob';
import { EdijobEditService } from '../../../services/edijobedit.service';
import { SearchTable } from '../../../../shared/models/searchtable';
import { forEach } from '@angular/router/src/utils/collection';


@Component({
    selector: 'app-edijobitem-edit',
    templateUrl: './edijobitem-edit.component.html',
    providers: [EdijobEditService]
})
export class EdijobItemEditComponent {
    // Local Variables 
    title = 'JOb Item List';

    mdate: string;

    @Input() menuid: string = '';
    @Input() type: string = '';
    @Input() RecordList: EdiJobItem[] = [];
    @Input() InvoiceList: EdiJobInvoicem[] = [];
    @Input() jobid: string = '';
    InitCompleted: boolean = false;
    menu_record: any;

    disableSave = true;
    loading = false;
    currentTab = 'LIST';
    bAdmin = false;
    bEdit = false;

    selectedRowIndex = 0;
    searchstring = '';
    sub: any;
    urlid: string;

    search_inv_pkid = "";
    ErrorMessage = "";
    InfoMessage = "";

    mode = '';
    pkid = '';

    constructor(
        private mainService: EdijobEditService,
        private route: ActivatedRoute,
        private gs: GlobalService
    ) {



    }

    // Init Will be called After executing Constructor
    ngOnInit() {
        if (!this.InitCompleted) {
            this.InitComponent();
            this.InitCompleted = true;
        }
        if (this.InvoiceList != null) {
            if (this.InvoiceList.length > 0)
                this.search_inv_pkid = this.InvoiceList[0].pkid;
        }
    }

    InitComponent() {
        this.bAdmin = false;
        this.bEdit = false;
        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record) {
            this.title = this.menu_record.menu_name;
            if (this.menu_record.rights_admin)
                this.bAdmin = true;
            if (this.menu_record.rights_edit)
                this.bEdit = true;
        }
        this.LoadCombo();
    }

    // Destroy Will be called when this component is closed
    ngOnDestroy() {
    }

    LovSelected(_Record: any) {
    }
    LoadCombo() {

    }


    allvalid(_rec: EdiJobItem) {
        let sError: string = "";
        let bret: boolean = true;
        this.ErrorMessage = '';
        this.InfoMessage = '';

        // if (this.gs.isBlank(_rec.pack_from)) {
        //     bret = false;
        //     sError += "\n\r  Packing From Has to be entered";
        // }

        // if (this.gs.isBlank(_rec.pack_to)) {
        //     bret = false;
        //     sError += "\n\r Packing To Has to be entered";
        // }

        // if (this.gs.isBlank(_rec.pack_unit)) {
        //     bret = false;
        //     sError += "\n\r Packing Unit Has to be entered";
        // }

        // if (bret === false)
        //     alert(sError);
        return bret;
    }

    UpdateRecord(_rec: EdiJobItem) {
        if (!this.allvalid(_rec))
            return;

        this.loading = true;
        this.ErrorMessage = '';
        this.InfoMessage = '';
        _rec._globalvariables = this.gs.globalVariables;
        this.mainService.UpdateItemRecord(_rec)
            .subscribe(response => {
                this.loading = false;
                this.FindMissingData();
                alert("Record Updated");
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }


    lUpdateALLRecord(_feildName: string) {

        let _rec: EdiJobItem = new EdiJobItem;
        for (let rec of this.RecordList) {
            _rec = rec;
            break;
        }

        _rec.itm_feild_name = _feildName;
        this.loading = true;
        this.ErrorMessage = '';
        this.InfoMessage = '';
        _rec._globalvariables = this.gs.globalVariables;
        this.mainService.UpdateItemRecord(_rec)
            .subscribe(response => {
                this.loading = false;
                this.FindMissingData();
                alert("Record Updated");
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }

    UpdateALLRecord(_feildName: any) {
        this.loading = true;
        let fieldName: keyof EdiJobItem = _feildName;
        let _fieldValue: any = '';
        if (this.RecordList.length > 0)
            _fieldValue = this.RecordList[0][fieldName];

        if (!confirm("Update " + _fieldValue + " to all items in the list?")) {
            return;
        }

        let eSearchData = {
            pkid: '',
            jobid: this.jobid,
            invid: this.search_inv_pkid,
            fieldName: _feildName,
            fieldValue: _fieldValue,
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code
        };

        this.ErrorMessage = '';
        this.mainService.UpdateAllItemRecord(eSearchData)
            .subscribe(response => {
                this.loading = false;
                for (let rec of this.RecordList) {
                    rec[fieldName] = _fieldValue;
                }
                this.FindMissingData();
                alert("Record Updated");
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }


    FindMissingData() {
        this.loading = true;
        let eSearchData = {
            pkid: '',
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code
        };

        this.ErrorMessage = '';
        this.mainService.FindMissingData(eSearchData)
            .subscribe(response => {
                this.loading = false;
                if (response.error)
                    alert(response.error);
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }

    ChangeInvoiceList() {
        this.loading = true;
        let _invno = "";
        if (this.InvoiceList != null) {
            var REC = this.InvoiceList.find(rec => rec.pkid == this.search_inv_pkid);
            if (REC != null) {
                _invno = REC.inv_no;
            }
        }
        let eSearchData = {
            pkid: this.search_inv_pkid,
            invno: _invno,
            company_code: this.gs.globalVariables.comp_code,
            branch_code: this.gs.globalVariables.branch_code
        };
        this.ErrorMessage = '';
        this.mainService.GetItemList(eSearchData)
            .subscribe(response => {
                this.loading = false;
                if (response.error)
                    alert(response.error);
                else
                    this.RecordList = response.list;
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                    alert(this.ErrorMessage);
                });
    }

}
