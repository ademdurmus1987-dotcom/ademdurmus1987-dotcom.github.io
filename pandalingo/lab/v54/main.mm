#import <UIKit/UIKit.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>
#import <CommonCrypto/CommonDigest.h>
#import <mach/mach.h>
#include "bench.hpp"
#include <fstream>

static unsigned long long footprint(){
    task_vm_info_data_t data={};
    mach_msg_type_number_t n=TASK_VM_INFO_COUNT;
    if(task_info(mach_task_self(),TASK_VM_INFO,(task_info_t)&data,&n)!=KERN_SUCCESS)return 0;
    return data.phys_footprint/1048576;
}
static void verify(const char *path,std::atomic_bool& stop){
    std::ifstream in(path,std::ios::binary);
    if(!in)throw std::runtime_error("Dosya açılamadı.");
    CC_SHA256_CTX hash;
    CC_SHA256_Init(&hash);
    std::vector<char> buf(1024*1024);
    while(in){
        lab::check(stop);
        in.read(buf.data(),buf.size());
        CC_SHA256_Update(&hash,buf.data(),(CC_LONG)in.gcount());
    }
    unsigned char bytes[CC_SHA256_DIGEST_LENGTH];
    CC_SHA256_Final(bytes,&hash);
    std::string sum;
    for(int b:bytes){
        const char *hex="0123456789abcdef";
        sum+=hex[b>>4];sum+=hex[b&15];
    }
    if(in.bad()||sum!="6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e")
        throw std::runtime_error("Dosya eşleşmedi. Qwen2.5 1.5B Instruct Q4_K_M seçin.");
}
@interface LabController:UIViewController<UIDocumentPickerDelegate>{
    std::atomic_bool cancel;
    UITextView *logView;
    UISegmentedControl *device;
    UIButton *pick;
    UIButton *halt;
    NSTimer *timer;
    unsigned long long peak;
}
@end
@implementation LabController
- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor=UIColor.systemBackgroundColor;
    device=[[UISegmentedControl alloc] initWithItems:@[@"CPU",@"Metal"]];
    device.selectedSegmentIndex=1;
    pick=[UIButton buttonWithType:UIButtonTypeSystem];
    [pick setTitle:@"Model seç ve ölç" forState:UIControlStateNormal];
    [pick addTarget:self action:@selector(choose) forControlEvents:UIControlEventTouchUpInside];
    halt=[UIButton buttonWithType:UIButtonTypeSystem];
    [halt setTitle:@"Durdur" forState:UIControlStateNormal];
    [halt addTarget:self action:@selector(stopTest) forControlEvents:UIControlEventTouchUpInside];
    halt.enabled=NO;
    logView=[UITextView new];logView.editable=NO;
    logView.font=[UIFont preferredFontForTextStyle:UIFontTextStyleBody];
    logView.text=@"PandaLab 54 · Yetişkin testi\nAltı örnek soru. Çıktılar filtresizdir. Çocuğa göstermeyin.\nDosyalar’dan yerel Qwen2.5 1.5B Instruct Q4_K_M dosyasını seçin.";
    UIStackView *row=[[UIStackView alloc] initWithArrangedSubviews:@[device,pick,halt]];
    row.distribution=UIStackViewDistributionFillEqually;
    UIStackView *stack=[[UIStackView alloc] initWithArrangedSubviews:@[row,logView]];
    stack.axis=UILayoutConstraintAxisVertical;stack.spacing=16;
    stack.translatesAutoresizingMaskIntoConstraints=NO;[self.view addSubview:stack];
    UILayoutGuide *g=self.view.safeAreaLayoutGuide;
    [NSLayoutConstraint activateConstraints:@[
        [stack.topAnchor constraintEqualToAnchor:g.topAnchor constant:18],
        [stack.bottomAnchor constraintEqualToAnchor:g.bottomAnchor constant:-16],
        [stack.leadingAnchor constraintEqualToAnchor:g.leadingAnchor constant:20],
        [stack.trailingAnchor constraintEqualToAnchor:g.trailingAnchor constant:-20],
        [row.heightAnchor constraintEqualToConstant:48]]];
    [NSNotificationCenter.defaultCenter addObserver:self selector:@selector(background:) name:UIApplicationDidEnterBackgroundNotification object:nil];
}
- (void)choose {
    UIDocumentPickerViewController *p=[[UIDocumentPickerViewController alloc] initForOpeningContentTypes:@[UTTypeData] asCopy:NO];
    p.delegate=self;[self presentViewController:p animated:YES completion:nil];
}
- (void)append:(NSString *)msg {
    logView.text=[logView.text stringByAppendingFormat:@"\n\n%@",msg];
    [logView scrollRangeToVisible:NSMakeRange(logView.text.length,0)];
}
- (void)sample { peak=MAX(peak,footprint()); }
- (void)stopTest {cancel.store(true);halt.enabled=NO;}
- (void)background:(NSNotification *)note {[self stopTest];}
- (void)didReceiveMemoryWarning {[super didReceiveMemoryWarning];[self stopTest];}
- (void)documentPicker:(UIDocumentPickerViewController *)p didPickDocumentsAtURLs:(NSArray<NSURL *> *)urls {
    NSURL *url=urls.firstObject;
    if(!url||!pick.enabled)return;
    if(![url startAccessingSecurityScopedResource]){[self append:@"Dosya erişimi verilmedi."];return;}
    const bool metal=device.selectedSegmentIndex==1;
    cancel.store(false);pick.enabled=NO;device.enabled=NO;halt.enabled=YES;
    peak=footprint();
    logView.text=[NSString stringWithFormat:@"%@ · Başlangıç %llu MiB · Dosya doğrulanıyor…",metal?@"Metal":@"CPU",peak];
    timer=[NSTimer scheduledTimerWithTimeInterval:0.2 repeats:YES block:^(NSTimer *t){[self sample];}];
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^{
        @autoreleasepool {
            auto report=[self](const std::string& line){
                NSString *message=[NSString stringWithUTF8String:line.c_str()]?:@"Eksik UTF-8 çıktısı";
                dispatch_async(dispatch_get_main_queue(),^{[self append:message];});
            };
            try{
                auto begin=lab::Clock::now();
                verify(url.fileSystemRepresentation,self->cancel);
                report("Doğrulama (ms): "+std::to_string(lab::elapsed(begin)));
                lab::run(url.fileSystemRepresentation,metal,self->cancel,report);
                report("Test tamamlandı.");
            }catch(const std::exception& e){report(e.what());}
            [url stopAccessingSecurityScopedResource];
            dispatch_async(dispatch_get_main_queue(),^{
                [self->timer invalidate];self->timer=nil;
                self->pick.enabled=YES;self->device.enabled=YES;self->halt.enabled=NO;
                [self append:[NSString stringWithFormat:@"Örneklenen en yüksek bellek %llu MiB · Test sonrası %llu MiB",self->peak,footprint()]];
            });
        }
    });
}
@end
@interface LabApp:UIResponder<UIApplicationDelegate>
@property(nonatomic,strong) UIWindow *window;
@end
@implementation LabApp
- (BOOL)application:(UIApplication *)app didFinishLaunchingWithOptions:(NSDictionary *)opts {
    self.window=[[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds];
    self.window.rootViewController=[LabController new];[self.window makeKeyAndVisible];return YES;
}
@end
int main(int argc,char **argv){@autoreleasepool{return UIApplicationMain(argc,argv,nil,NSStringFromClass(LabApp.class));}}
