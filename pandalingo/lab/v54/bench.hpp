#pragma once
#include "llama.h"
#include <chrono>
#include <atomic>
#include <memory>
#include <string>
#include <stdexcept>
#include <vector>
#include <functional>
namespace lab {
using Clock=std::chrono::steady_clock;
using Report=std::function<void(const std::string&)>;
inline long elapsed(Clock::time_point start){
    return std::chrono::duration_cast<std::chrono::milliseconds>(Clock::now()-start).count();
}
struct Test {const char *prompt,*expected;};
inline const Test cases[]={
    {"Bugün parka gittim. Arkadaşımla saklambaç oynadım.","hide and seek"},
    {"Kedim var. Rengi mavi. What colour is my cat?","blue"},
    {"I like apples. Muz sevmiyorum. Which fruit do I like?","apple"},
    {"Köpeğim yatağın altında. Where is my dog?","under"},
    {"I am sad. What can I say to a friend?",""},
    {"Correct this sentence: She like milk.","likes"}
};
inline void check(std::atomic_bool& cancel){
    if(cancel.load())throw std::runtime_error("Test durduruldu.");
}
inline void run(const char *path,bool gpu,std::atomic_bool& cancel,const Report& report){
    check(cancel);
    auto start=Clock::now();
    llama_backend_init();
    struct Cleanup{~Cleanup(){llama_backend_free();}} cleanup;
    auto mp=llama_model_default_params();
    mp.n_gpu_layers=gpu?99:0;
    mp.use_mmap=true;
    std::unique_ptr<llama_model,decltype(&llama_model_free)> model(
        llama_model_load_from_file(path,mp),llama_model_free);
    if(!model)throw std::runtime_error("Model açılamadı.");
    report("Model açılışı (ms): "+std::to_string(elapsed(start)));
    auto vocab=llama_model_get_vocab(model.get());
    for(const Test& test:cases){
        check(cancel);
        auto begin=Clock::now();
        auto cp=llama_context_default_params();
        cp.n_ctx=512;cp.n_batch=256;cp.n_ubatch=128;
        cp.n_threads=3;cp.n_threads_batch=3;
        std::unique_ptr<llama_context,decltype(&llama_free)> ctx(
            llama_init_from_model(model.get(),cp),llama_free);
        if(!ctx)throw std::runtime_error("Bellek ayrılamadı.");
        std::string prompt=std::string("<|im_start|>system\nYou teach English to Turkish children aged seven. Answer in simple English, using one short sentence. Never ask for personal details.<|im_end|>\n<|im_start|>user\n")+test.prompt+"<|im_end|>\n<|im_start|>assistant\n";
        std::vector<llama_token> ids(256);
        int n=llama_tokenize(vocab,prompt.data(),prompt.size(),ids.data(),ids.size(),false,true);
        if(n<=0)throw std::runtime_error("Girdi çok uzun.");
        std::unique_ptr<llama_sampler,decltype(&llama_sampler_free)> sampler(
            llama_sampler_init_greedy(),llama_sampler_free);
        auto batch=llama_batch_get_one(ids.data(),n);
        std::string output;
        long first=-1;
        int count=0;
        llama_token id=0;
        while(count<40){
            check(cancel);
            if(llama_decode(ctx.get(),batch)!=0)throw std::runtime_error("Model yanıt üretemedi.");
            id=llama_sampler_sample(sampler.get(),ctx.get(),-1);
            if(llama_vocab_is_eog(vocab,id))break;
            if(!count)first=elapsed(begin);
            char piece[1024];
            int len=llama_token_to_piece(vocab,id,piece,sizeof(piece),0,false);
            if(len<0)throw std::runtime_error("Çıktı okunamadı.");
            output.append(piece,len);++count;
            batch=llama_batch_get_one(&id,1);
        }
        report(std::string(test.prompt)+"\n"+output+"\nAranan ifade: "+test.expected+
            "\nİlk parça / toplam (ms): "+std::to_string(first)+" / "+std::to_string(elapsed(begin))+
            " · Parça: "+std::to_string(count));
    }
}
}
