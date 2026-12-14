
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { initialStateOnlineTrack, iOnlineTrackModel, Joborderm } from '../models/joborder';
import { GlobalService } from '../../core/services/global.service';
import { JobOrder_VM } from '../models/joborder';


@Injectable()
export class OnlineTrackService {

  private screen_id = '';
  private screen_type = '';
  public state: iOnlineTrackModel = { ...initialStateOnlineTrack };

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
      this.state = { ...initialStateOnlineTrack };
      this.state.Initialized = false;
      this.state.from_date = '';
      this.state.to_date = '';
      this.state.job_docno = '';
      this.state.ord_invoice = '';
      this.state.ord_status = 'ALL';
      this.state.ord_po = '';

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrack/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrack/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Joborderm) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrack/Save', Record, this.gs.headerparam2('authorized'));
  }
  
  Upload(Record: JobOrder_VM) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrack/Upload', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrack/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

//   GenerateXmlEdiMexico(SearchData: any) {
//     return this.http2.post<any>(this.gs.baseUrl + '/api/Xml/XmlEdi/GenerateXmlEdiMexico', SearchData, this.gs.headerparam2('authorized'));
//   }
  DeleteRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/OnlineTrack/DeleteRecord', SearchData, this.gs.headerparam2('authorized'));
  }
  
}





