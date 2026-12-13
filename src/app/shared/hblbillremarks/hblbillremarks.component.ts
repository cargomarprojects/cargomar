import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { GenRemarksService } from '../services/genremarks.service';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { HblBillRemarksService } from '../services/HblBillRemarks.service';

@Component({
    selector: 'app-hblbillremarks',
    templateUrl: './hblbillremarks.component.html'
})
export class HblBillRemarksComponent implements OnInit {

    public errorMessage: string = '';
    public tab: string = 'main';
    @ViewChild('billremarksmodal') _billremarksModal: any;

    private _pkid: string;
    @Input() set pkid(value: string) {
        this._pkid = value;
    }

    private _refno: string;
    @Input() set refno(value: string) {
        this._refno = value;
    }

    public _btncaption: string;
    @Input() set btncaption(value: string) {
        this._btncaption = value;
    }

    private _type: string;
    @Input() set type(value: string) {
        this._type = value;
    }

    @Output() callbackevent = new EventEmitter<any>();

    private _bill_status: string = '';
    private _bill_remarks: string = '';

    modal: any;

    constructor(
        private modalService: NgbModal,
        private http2: HttpClient,
        private mainservice: HblBillRemarksService,
        private gs: GlobalService) {
    }

    ngOnInit() {

    }

    GetRemarks(remmodal: any = null) {

        if (this.gs.isBlank(this._pkid)) {
            alert('Invalid ID');
            return;
        }

        let SearchData = {
            pkid: ''
        }

        SearchData.pkid = this._pkid;

        this.mainservice.GetRemarks(SearchData).subscribe(response => {
            this._bill_status = response.bill_status;
            this._bill_remarks = response.bill_remarks;

            this.open(remmodal);

        }, error => {
            alert(this.gs.getError(error));
        });

    }
    open(content: any) {
        this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
    }

    SaveRemarks() {

        if (this.gs.isBlank(this._pkid)) {
            alert('Invalid ID');
            return;
        }
        if (!this.gs.isBlank(this._bill_status) && this.gs.isBlank(this._bill_remarks)) {
            alert('Remarks cannot be blank');
            return;
        }


        let SearchData = {
            pkid: '',
            bill_status: '',
            bill_remarks: '',
            rec_category: '',
            comp_code: '',
            branch_code: '',
            user_code: '',
            hblno: '',
            ipaddress: '',
            appid: '',
            deviceid: '',
        }

        SearchData.pkid = this._pkid;
        SearchData.bill_status = this._bill_status;
        SearchData.bill_remarks = this._bill_remarks
        SearchData.rec_category = this._type;
        SearchData.comp_code = this.gs.globalVariables.comp_code;
        SearchData.branch_code = this.gs.globalVariables.branch_code;
        SearchData.user_code = this.gs.globalVariables.user_code;
        SearchData.hblno = this._refno;
        SearchData.ipaddress = this.gs.globalVariables.ipaddress;
        SearchData.appid = this.gs.globalVariables.appid;
        SearchData.deviceid = this.gs.globalVariables.deviceid;

        this.mainservice.SaveRemarks(SearchData).subscribe(response => {

            if (response.status == "OK") {
                if (this.callbackevent)
                    this.callbackevent.emit({ action: 'SAVE', id: this._pkid, bill_status: this._bill_status, bill_remarks: this._bill_remarks });
            }

            this.modal.close();

        }, error => {
            alert(this.gs.getError(error));
        });

    }

    OnBlur(feild: string) {
        if (feild == "_bill_remarks")
            this._bill_remarks = this._bill_remarks.toUpperCase();
    }

    CloseModal(_type: string) {
        if (_type == "OK") {
            this.SaveRemarks();
        } else
            this.modal.close();
    }

    public show(_spkid: string, _stype: string, _srefno: string, _sbillstatus: string) {

        if (!this.gs.isBlank(_spkid)) {
            this._pkid = _spkid;
            this._type = _stype;
            this._refno = _srefno;
            this._btncaption = _sbillstatus;
            this.GetRemarks(this._billremarksModal);
        }
    }
}