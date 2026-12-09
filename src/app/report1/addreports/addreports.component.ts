import { Component, Input, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { SearchTable } from '../../shared/models/searchtable';
import { AddReports } from '../models/addreports';
import { AddReportsService } from '../services/addreports.service';
import { DateComponent } from '../../shared/date/date.component';
import { AutoCompleteMultiComponent } from '../../shared/autocompletemulti/autocompletemulti.component';

@Component({
    selector: 'app-addreports',
    templateUrl: './addreports.component.html',
    providers: [AddReportsService]
})

export class AddReportsComponent {
    title = 'Additional Reports'

    @ViewChild('todate') private todate: DateComponent;
    @ViewChild('BrLov') private BrLovMulti: AutoCompleteMultiComponent;
    @Input() menuid: string = '';
    @Input() type: string = '';
    InitCompleted: boolean = false;
    menu_record: any;
    sub: any;
    urlid: string;

    modal: any;

    selectedRowIndex = 0;
    ErrorMessage = "";
    mode = '';
    pkid = '';

    type_date: string = 'SOB';
    from_date: string = '';
    to_date: string = '';

    pendjobs_from_date: string = '2026-04-01';
    pendjobs_to_date: string = '';

    sales_from_date: string = '';
    sales_to_date: string = '';

    chk_is_se: boolean = false;
    chk_is_si: boolean = false;
    chk_is_ae: boolean = false;
    chk_is_ai: boolean = false;
    selectedBrCodes: string = "";

    full_year: boolean = false;
    bExcel = false;
    bCompany = false;
    bAdmin = false;
    loading = false;
    currentTab = 'LIST';
    searchstring = '';

    SearchData = {
        type: '',
        pkid: '',
        report_folder: '',
        company_code: '',
        branch_code: '',
        branch_name: '',
        year_code: '',
        from_date: '',
        to_date: '',
        user_pkid: this.gs.globalVariables.user_pkid,
        user_code: this.gs.globalVariables.user_code,
        auto_mail: "N",
        full_year: false,
        category: ''
    };

    sSubject: string = '';
    sMsg: string = '';
    sHtml: string = '';
    sMailType: string = 'MIS-WEEKLY-VOLUME-REPORT';
    AttachList: any[] = [];
    FileList: any[] = [];
    // Array For Displaying List
    RecordList: AddReports[] = [];
    //  Single Record for add/edit/view details
    Record: AddReports = new AddReports;


    constructor(
        private modalService: NgbModal,
        private mainService: AddReportsService,
        private route: ActivatedRoute,
        private gs: GlobalService
    ) {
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
    }

    InitComponent() {
        this.bExcel = false;
        this.bCompany = false;
        this.bAdmin = false;
        this.menu_record = this.gs.getMenu(this.menuid);
        if (this.menu_record) {
            this.title = this.menu_record.menu_name;
            if (this.menu_record.rights_company)
                this.bCompany = true;
            if (this.menu_record.rights_admin)
                this.bAdmin = true;
            if (this.menu_record.rights_print)
                this.bExcel = true;
        }
        this.Init();
        this.initLov();
        this.LoadCombo();
    }

    Init() {
        let dayOfWk: number = 0;
        this.pendjobs_from_date = '2026-04-01';
        this.pendjobs_to_date = this.gs.defaultValues.today;
        var today = new Date();
        dayOfWk = today.getDay();
        var wkday = today.getDate() - today.getDay() + 1;
        var wkStart = new Date(today.setDate(wkday));

        this.to_date = wkStart.toISOString().slice(0, 10);

        if (dayOfWk == 1) {
            //if Monday will show previous week
            wkStart = new Date(new Date(wkStart).setDate(wkStart.getDate() - 7));
            var wkEnd = new Date(new Date(wkStart).setDate(wkStart.getDate() + 6));
            this.sales_from_date = wkStart.toISOString().slice(0, 10);
            this.sales_to_date = wkEnd.toISOString().slice(0, 10);
        } else {
            this.sales_from_date = wkStart.toISOString().slice(0, 10);
            this.sales_to_date = this.gs.defaultValues.today;
        }
    }

    // // Destroy Will be called when this component is closed
    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    initLov(caption: string = '') {




    }

    LovSelected(_Record: SearchTable) {
        if (_Record.controlname == "BRANCH") {
            this.selectedBrCodes = _Record.code;
        }
    }
    LoadCombo() {
    }


    //function for handling LIST/NEW/EDIT Buttons
    ActionHandler(action: string, id: string) {
        this.ErrorMessage = '';
        if (action == 'LIST') {
            this.mode = '';
            this.pkid = '';
            this.currentTab = 'LIST';
        }
    }

    ResetControls() {

    }

    // // Query List Data
    List(_type: string, mailsent: any) {

        this.ErrorMessage = '';
        //if (this.from_date.trim().length <= 0) {
        //  this.ErrorMessage = "From Date Cannot Be Blank";
        //  return;
        //}
        //if (this.to_date.trim().length <= 0) {
        //  this.ErrorMessage = "To Date Cannot Be Blank";
        //  return;
        //}

        this.loading = true;
        this.pkid = this.gs.getGuid();
        this.SearchData.type = _type;
        this.SearchData.pkid = this.pkid;
        this.SearchData.report_folder = this.gs.globalVariables.report_folder;
        this.SearchData.company_code = this.gs.globalVariables.comp_code;
        this.SearchData.branch_code = this.gs.globalVariables.branch_code;
        this.SearchData.branch_name = this.gs.globalVariables.branch_name;
        this.SearchData.year_code = this.gs.globalVariables.year_code;
        this.SearchData.to_date = this.to_date;
        this.SearchData.full_year = this.full_year;

        this.ErrorMessage = '';
        this.mainService.List(this.SearchData)
            .subscribe(response => {
                this.loading = false;
                // this.Downloadfile(response.filename, response.filetype, response.filedisplayname);

                if (_type == 'MAIL') {
                    this.FileList = response.filelist;
                    this.AttachList = new Array<any>();
                    for (let rec of this.FileList) {
                        this.AttachList.push({ filename: rec.filename, filetype: rec.filetype, filedisplayname: rec.filedisplayname, filesize: rec.filesize });
                    }
                    this.sMailType = "MIS-WEEKLY-VOLUME-REPORT";
                    this.sSubject = response.subject;
                    this.sMsg = response.message;
                    this.open(mailsent);
                }
                else {
                    this.FileList = response.filelist;
                    for (let rec of this.FileList) {
                        this.Downloadfile(rec.filename, rec.filetype, rec.filedisplayname);
                    }
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }

    Downloadfile(filename: string, filetype: string, filedisplayname: string) {
        this.gs.DownloadFile(this.gs.globalVariables.report_folder, filename, filetype, filedisplayname);
    }

    OnChange(field: string) {
        this.RecordList = null;

    }

    Close() {
        this.gs.ClosePage('home');
    }

    open(content: any) {
        this.modal = this.modalService.open(content, { backdrop: 'static', keyboard: true });
    }

    SalesReport(_type: string, mailsent: any) {

        this.ErrorMessage = '';
        if (this.sales_from_date.trim().length <= 0) {
            this.ErrorMessage = "From Date Cannot Be Blank";
            return;
        }
        if (this.sales_to_date.trim().length <= 0) {
            this.ErrorMessage = "To Date Cannot Be Blank";
            return;
        }

        this.loading = true;
        this.pkid = this.gs.getGuid();
        this.SearchData.type = _type;
        this.SearchData.pkid = this.pkid;
        this.SearchData.report_folder = this.gs.globalVariables.report_folder;
        this.SearchData.company_code = this.gs.globalVariables.comp_code;
        this.SearchData.branch_code = this.gs.globalVariables.branch_code;
        this.SearchData.branch_name = this.gs.globalVariables.branch_name;
        this.SearchData.year_code = this.gs.globalVariables.year_code;
        this.SearchData.from_date = this.sales_from_date;
        this.SearchData.to_date = this.sales_to_date;
        this.ErrorMessage = '';
        this.mainService.SalesReport(this.SearchData)
            .subscribe(response => {
                this.loading = false;

                if (_type == 'MAIL') {
                    this.FileList = response.filelist;
                    this.AttachList = new Array<any>();
                    for (let rec of this.FileList) {
                        this.AttachList.push({ filename: rec.filename, filetype: rec.filetype, filedisplayname: rec.filedisplayname, filesize: rec.filesize });
                    }
                    this.sMailType = "MIS-WEEKLY-SALES-REPORT";
                    this.sSubject = response.subject;
                    this.sMsg = response.message;
                    this.open(mailsent);
                }
                else {
                    this.FileList = response.filelist;
                    for (let rec of this.FileList) {
                        this.Downloadfile(rec.filename, rec.filetype, rec.filedisplayname);
                    }
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }

    CustomerDetails() {

        if (!confirm("Download Customer Details")) {
            return;
        }
        this.ErrorMessage = '';
        this.loading = true;
        this.pkid = this.gs.getGuid();
        this.SearchData.type = 'SCREEN';
        this.SearchData.pkid = this.pkid;
        this.SearchData.report_folder = this.gs.globalVariables.report_folder;
        this.SearchData.company_code = this.gs.globalVariables.comp_code;
        this.SearchData.branch_code = this.gs.globalVariables.branch_code;
        this.SearchData.year_code = this.gs.globalVariables.year_code;
        this.mainService.CustomerDetails(this.SearchData)
            .subscribe(response => {
                this.loading = false;
                this.FileList = response.filelist;
                for (let rec of this.FileList) {
                    this.Downloadfile(rec.filename, rec.filetype, rec.filedisplayname);
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }

    LockedSmanReport(_type: string, mailsent: any) {

        this.ErrorMessage = '';
        if (this.sales_from_date.trim().length <= 0) {
            this.ErrorMessage = "From Date Cannot Be Blank";
            return;
        }
        if (this.sales_to_date.trim().length <= 0) {
            this.ErrorMessage = "To Date Cannot Be Blank";
            return;
        }

        this.loading = true;
        this.pkid = this.gs.getGuid();
        this.SearchData.type = _type;
        this.SearchData.pkid = this.pkid;
        this.SearchData.report_folder = this.gs.globalVariables.report_folder;
        this.SearchData.company_code = this.gs.globalVariables.comp_code;
        this.SearchData.branch_code = this.gs.globalVariables.branch_code;
        this.SearchData.branch_name = this.gs.globalVariables.branch_name;
        this.SearchData.year_code = this.gs.globalVariables.year_code;
        this.SearchData.from_date = this.sales_from_date;
        this.SearchData.to_date = this.sales_to_date;
        this.ErrorMessage = '';
        this.mainService.LockedSmanReport(this.SearchData)
            .subscribe(response => {
                this.loading = false;

                if (_type == 'MAIL') {
                    this.FileList = response.filelist;
                    this.AttachList = new Array<any>();
                    for (let rec of this.FileList) {
                        this.AttachList.push({ filename: rec.filename, filetype: rec.filetype, filedisplayname: rec.filedisplayname, filesize: rec.filesize });
                    }
                    this.sMailType = "LOCKED-SMAN-REPORT";
                    this.sSubject = response.subject;
                    this.sMsg = response.message;
                    this.open(mailsent);
                }
                else {
                    if (response.error) {
                        alert(response.error);
                    } else {
                        this.FileList = response.filelist;
                        for (let rec of this.FileList) {
                            this.Downloadfile(rec.filename, rec.filetype, rec.filedisplayname);
                        }
                    }
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }

    PendingDocReport(_type: string, mailsent: any) {

        this.ErrorMessage = '';
        if (this.sales_from_date.trim().length <= 0) {
            this.ErrorMessage = "From Date Cannot Be Blank";
            return;
        }
        if (this.sales_to_date.trim().length <= 0) {
            this.ErrorMessage = "To Date Cannot Be Blank";
            return;
        }

        this.loading = true;
        this.pkid = this.gs.getGuid();
        this.SearchData.type = _type;
        this.SearchData.pkid = this.pkid;
        this.SearchData.report_folder = this.gs.globalVariables.report_folder;
        this.SearchData.company_code = this.gs.globalVariables.comp_code;
        this.SearchData.branch_code = '';
        this.SearchData.branch_name = '';
        this.SearchData.year_code = this.gs.globalVariables.year_code;
        this.SearchData.from_date = this.sales_from_date;
        this.SearchData.to_date = this.sales_to_date;
        this.ErrorMessage = '';
        this.mainService.PendingDocReport(this.SearchData)
            .subscribe(response => {
                this.loading = false;

                if (_type == 'MAIL') {
                    this.FileList = response.filelist;
                    this.AttachList = new Array<any>();
                    for (let rec of this.FileList) {
                        this.AttachList.push({ filename: rec.filename, filetype: rec.filetype, filedisplayname: rec.filedisplayname, filesize: rec.filesize });
                    }
                    this.sMailType = "PENDING-DOC-REPORT";
                    this.sSubject = response.subject;
                    this.sMsg = response.message;
                    this.open(mailsent);
                }
                else {
                    if (response.error) {
                        alert(response.error);
                    } else {
                        this.FileList = response.filelist;
                        for (let rec of this.FileList) {
                            this.Downloadfile(rec.filename, rec.filetype, rec.filedisplayname);
                        }
                    }
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }

    PendingBillJobs(_type: string, mailsent: any) {

        let _category: string = "";

        if (!this.gs.isBlank(this.BrLovMulti))
            this.BrLovMulti.Close();

        this.ErrorMessage = '';
        if (this.pendjobs_from_date.trim().length <= 0) {
            this.ErrorMessage = "From Date Cannot Be Blank";
            return;
        }
        if (this.pendjobs_to_date.trim().length <= 0) {
            this.ErrorMessage = "To Date Cannot Be Blank";
            return;
        }

        if (this.chk_is_se) {
            if (_category != "")
                _category += ","
            _category += "SEA EXPORT"
        }
        if (this.chk_is_si) {
            if (_category != "")
                _category += ","
            _category += "SEA IMPORT"
        }
        if (this.chk_is_ae) {
            if (_category != "")
                _category += ","
            _category += "AIR EXPORT"
        }
        if (this.chk_is_ai) {
            if (_category != "")
                _category += ","
            _category += "AIR IMPORT"
        }

        this.loading = true;
        this.pkid = this.gs.getGuid();
        this.SearchData.type = _type;
        this.SearchData.pkid = this.pkid;
        this.SearchData.report_folder = this.gs.globalVariables.report_folder;
        this.SearchData.company_code = this.gs.globalVariables.comp_code;
        this.SearchData.branch_code = this.selectedBrCodes;
        this.SearchData.branch_name = '';
        this.SearchData.year_code = this.gs.globalVariables.year_code;
        this.SearchData.from_date = this.pendjobs_from_date;
        this.SearchData.to_date = this.pendjobs_to_date;
        this.SearchData.category = _category;

        this.ErrorMessage = '';
        this.mainService.PendingBillJobs(this.SearchData)
            .subscribe(response => {
                this.loading = false;

                if (_type == 'MAIL') {
                    this.FileList = response.filelist;
                    this.AttachList = new Array<any>();
                    for (let rec of this.FileList) {
                        this.AttachList.push({ filename: rec.filename, filetype: rec.filetype, filedisplayname: rec.filedisplayname, filesize: rec.filesize });
                    }
                    this.sMailType = "PENDING-BILL-JOBS";
                    this.sSubject = response.subject;
                    this.sMsg = response.message;
                    this.open(mailsent);
                }
                else {
                    if (response.error) {
                        alert(response.error);
                    } else {
                        this.FileList = response.filelist;
                        for (let rec of this.FileList) {
                            this.Downloadfile(rec.filename, rec.filetype, rec.filedisplayname);
                        }
                    }
                }
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }
    /* 
    AutoEmail()
    {
          this.loading = true; //MIS report
        let eSearchData = {
            user_pkid: "C2AD01C8-0585-403D-83D7-4C2E8854EE5C",
            user_code: "ADMIN",
            company_code: this.gs.globalVariables.comp_code,
            type: 'MAIL',
            report_folder: this.gs.globalVariables.report_folder,
            auto_mail: "Y",
            from_date: "2022-11-28",
            to_date: "2022-12-04"
          };

        this.ErrorMessage = '';
        this.mainService.SalesReport(eSearchData)
            .subscribe(response => {
                this.loading = false;

                if(response.retvalue)
                alert('Sent')
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }
    AutoEmail1()
    {
        this.loading = true; //Volume report
        let eSearchData = {
            user_pkid: "C2AD01C8-0585-403D-83D7-4C2E8854EE5C",
            user_code: "ADMIN",
            company_code: this.gs.globalVariables.comp_code,
            type: 'MAIL',
            report_folder: this.gs.globalVariables.report_folder,
            auto_mail: "Y",
            to_date: "2022-11-28"
          };

        this.ErrorMessage = '';
        this.mainService.List(eSearchData)
            .subscribe(response => {
                this.loading = false;

                if(response.retvalue)
                alert('Sent')
            },
                error => {
                    this.loading = false;
                    this.ErrorMessage = this.gs.getError(error);
                });
    }
     */
}
