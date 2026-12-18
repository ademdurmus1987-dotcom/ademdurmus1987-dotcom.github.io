#include "bench.hpp"
#include <iostream>
int main(int argc,char **argv){
    if(argc!=2)return 2;
    std::atomic_bool stop{false};
    try{lab::run(argv[1],false,stop,[](auto& s){std::cout<<s<<"\n";});}
    catch(const std::exception& ex){std::cerr<<ex.what()<<"\n";return 1;}
}
