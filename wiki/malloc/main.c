#include <stdlib.h>
#include <stdio.h>

int main(){
    int* val = (int*)malloc(sizeof(int));
    if(!val){
        //handle the error
    }

    *val = 50000;
    printf("%d\n", *val);

    free(val);

    return 0;
}