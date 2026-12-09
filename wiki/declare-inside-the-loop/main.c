#include <stdio.h>

#define L 4
#define C 8

int main(){
    int mat[L][C];

    for(size_t i=0; i<L; ++i){
        for(size_t j=0; j<C; ++j){
            mat[i][j] = j;
        }
    }

    for(size_t i=0; i<L; ++i){
        for(size_t j=0; j<C; ++j){
            printf("%d ", mat[i][j]);
        }
        putchar('\n');
    }

    return 0;
}