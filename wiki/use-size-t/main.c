#include <stdio.h>
#include <stdlib.h>

#define SIZE 2147483649 //2^31+1

int main(){
    char* arr = malloc(SIZE * sizeof(char));
    if(arr == NULL){
        fprintf(stderr, "No memory");
        return 1;
    }

    //just for fun, let's fill the vector backwards
    for(size_t i=SIZE; i > 0; ){
        i--;
        arr[i] = 'a';
    }
    
    printf("Last: %c\n", arr[SIZE-1]);

    return 0;
}