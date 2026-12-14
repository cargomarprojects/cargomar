
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iLinerBkmModel, LinerBkm, initialState } from '../../operations/models/linerbkm';

@Injectable()
export class ShipTrackMasterService {

    private screen_id = '';
    private screen_type = '';
    public state: iLinerBkmModel = { ...initialState };

    constructor(
        private http2: HttpClient,
        private gs: GlobalService) {
    }

    public init(_screen_id: string, _screen_type: string) {
      this.screen_id = _screen_id;
      this.screen_type = _screen_type;
      this.loadState();
    }

    private loadState() {
      if (this.gs.appStates[this.screen_id])
        this.state = this.gs.appStates[this.screen_id];
      else {
        this.state = { ...initialState };
        this.state.Initialized = false;
        this.state.from_date = this.gs.defaultValues.lastmonthdate;
        this.state.to_date = this.gs.defaultValues.today;
        this.state.list_opr_type = "SEA EXPORT";

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ShipTrackMaster/List', SearchData, this.gs.headerparam2('authorized'));
    }

    TrackingList(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ShipTrackMaster/TrackingList', SearchData, this.gs.headerparam2('authorized'));
    }

    UpdateMasterTrk(Record: LinerBkm) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ShipTrackMaster/UpdateMasterTrk', Record, this.gs.headerparam2('authorized'));
    }

     
}

