import { Component, Input, Output, OnInit, OnDestroy, EventEmitter } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';

import { GlobalService } from '../../../../core/services/global.service';
import { EdiJob, EdiJobInvoicem, EdiJobPacking } from '../../../models/edijob';
import { EdijobEditService } from '../../../services/edijobedit.service';
import { SearchTable } from '../../../../shared/models/searchtable';


@Component({
    selector: 'app-edijobinvoice-edit',
    templateUrl: './edijobinvoice-edit.component.html',
    providers: [EdijobEditService]
})
export class EdijobInvoiceEditComponent {
    // Local Variables 
    title = 'JOb Packing List';

    mdate: string;

    @Input() menuid: string = '';
    @Input() type: string = '';
    @Input() RecordList: EdiJobPacking[] = [];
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


    allvalid(_rec: EdiJobInvoicem) {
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

    UpdateRecord(_rec: EdiJobInvoicem) {
        if (!this.allvalid(_rec))
            return;

        this.loading = true;
        this.ErrorMessage = '';
        this.InfoMessage = '';
        _rec._globalvariables = this.gs.globalVariables;
        this.mainService.UpdateInvoiceRecord(_rec)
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

}
