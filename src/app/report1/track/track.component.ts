import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../../core/services/global.service';
import { SearchTable } from '../../shared/models/searchtable';
import { TrackReport } from '../models/track';
import { RepService } from '../services/report.service';

@Component({
  selector: 'app-track',
  templateUrl: './track.component.html',
  providers: [RepService]
})

export class TrackComponent {
  title = 'Tracking Report'

  @Input() menuid: string = '';
  @Input() type: string = '';

  InitCompleted: boolean = false;
  menu_record: any;
  sub: any;
  urlid: string;

  /// ErrorMessage = "";
  /// mode = '';
  /// pkid = '';

  loading = false;

  /// currentTab = 'LIST';
  /// searchcntrno = '';
  /// searchblno = '';

  // Array For Displaying List
  /// RecordList: TrackReport[] = [];
  // Single Record for add/edit/view details
  Record: TrackReport = new TrackReport;

  constructor(
    public ms: RepService,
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
    this.ms.init(this.menuid, this.type);
  }

  InitComponent() {
    this.menu_record = this.gs.getMenu(this.menuid);
    if (this.menu_record) {
      this.title = this.menu_record.menu_name;
    }
    this.Init();
    this.initLov();
    this.LoadCombo();
  }

  Init() {
    /// this.RecordList = null;
    // this.ms.state.RecordList = [];
    // this.ms.state.searchcntrno = "";
    // this.ms.state.searchblno = "";
  }

  // Destroy Will be called when this component is closed
  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  ngAfterViewInit() {
    this.restoreRowPosition();
  }

  restoreRowPosition() {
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

  initLov(caption: string = '') {
  }

  LovSelected(_Record: SearchTable) {
    // Company Settings
  }
  LoadCombo() {
  }


  // Query List Data
  TrackList(_type: string) {

    this.ms.state.ErrorMessage = '';
    if (this.ms.state.searchcntrno.trim().length <= 0 && this.ms.state.searchblno.trim().length <= 0) {
      // this.RecordList = null;
      this.ms.state.RecordList = [];
      this.ms.state.ErrorMessage = "Invalid Search";
      return;
    }

    let SearchData = {
      id: "2018",
      cntrno: this.ms.state.searchcntrno,
      hblno: this.ms.state.searchblno
    };

    this.loading = true;
    this.ms.state.ErrorMessage = '';
    this.ms.TrackList(SearchData)
      .subscribe(response => {
        this.loading = false;
        this.ms.state.RecordList = response.list;
      },
      error => {
        this.loading = false;
        // this.RecordList = null;
        this.ms.state.RecordList = [];
        this.ms.state.ErrorMessage = this.gs.getError(error);
      });
  }

   
  Close() {
    this.gs.ClosePage('home');
  }

}
