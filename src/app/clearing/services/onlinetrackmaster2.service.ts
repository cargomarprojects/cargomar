
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { initialStateOnlineTrackMaster2, iOnlineTrackMaster2Model, Joborderm } from '../models/joborder';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class OnlineTrackMaster2Service {

  private screen_id = '';
  private screen_type = '';
  public state: iOnlineTrackMaster2Model = { ...initialStateOnlineTrackMaster2 };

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
      this.state = { ...initialStateOnlineTrackMaster2 };
      this.state.Initialized = false;
      this.state.from_date = this.gs.globalVariables.year_start_date;
      this.state.to_date = '';
      this.state.list_opr_type = 'SEA EXPORT,AIR EXPORT';
      this.state.list_tp_code = '';
      this.state.is_both = true;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrackMaster2/List', SearchData, this.gs.headerparam2('authorized'));
  }
  TrackingList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrackMaster2/TrackingList', SearchData, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrackMaster2/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }
}
